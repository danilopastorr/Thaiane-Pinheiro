import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  Bell, 
  Users, 
  FileText, 
  Settings, 
  Plus, 
  Save, 
  Trash2, 
  LogOut, 
  AlertCircle,
  X,
  ShieldCheck
} from 'lucide-react';
import { 
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  onAuthStateChanged, 
  signOut,
  User as FirebaseUser 
} from 'firebase/auth';
import { 
  collection, 
  query, 
  onSnapshot, 
  doc, 
  getDoc,
  setDoc,
  addDoc,
  deleteDoc,
  orderBy,
  updateDoc
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';

export const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState<'notices' | 'students' | 'staff' | 'settings' | 'team'>('notices');
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [userRole, setUserRole] = useState<string>('admin'); // Local role for the session
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [userProfile, setUserProfile] = useState<any>(null);
  
  const [notices, setNotices] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [staff, setStaff] = useState<any[]>([]);
  const [team, setTeam] = useState<any[]>([]);
  const [settings, setSettings] = useState<any>({
    headerImage: '',
    siteName: 'Colégio Thaiane Pinheiro',
    gallery: []
  });

  const [newGalleryUrl, setNewGalleryUrl] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'notice' | 'student' | 'staff' | 'team'>('notice');
  const [editingItem, setEditingItem] = useState<any>(null);

  // Filters
  const [filterClass, setFilterClass] = useState('');
  const [filterName, setFilterName] = useState('');

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    // Check local session for the "admin" user
    const session = localStorage.getItem('admin_session');
    if (session === 'active') {
      setIsAdmin(true);
      setUser({ email: 'admin@escola.com', displayName: 'Administrador' } as any);
    }
    // Fetch user profile if we have a session
    const fetchProfile = async () => {
      const role = localStorage.getItem('admin_role');
      const email = role === 'admin' ? 'admin@escola.com' : role === 'director' ? 'diretor@escola.com' : 'professor@escola.com';
      
      // In a real app we'd query by email or UID
      // For now we'll just set the role and assigned class for demo
      setUserRole(role || 'admin');
      if (role === 'teacher') {
        setUserProfile({ assignedClass: '8º Ano A' });
      }
    };

    if (isAdmin) fetchProfile();
    setLoading(false);
  }, [isAdmin]);

  useEffect(() => {
    if (!isAdmin) return;

    // We still use Firestore for data, but without requiring a Firebase Auth UID
    const unsubscribeNotices = onSnapshot(query(collection(db, 'notices'), orderBy('date', 'desc')), (snapshot) => {
      setNotices(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (err) => {
      console.error("Firestore Error:", err);
      // If we get a permission error, it's because rules need update
      if (err.message.includes('permission-denied')) {
        setError("Erro de permissão no banco de dados. Atualizando as regras...");
      }
    });

    const unsubscribeStudents = onSnapshot(collection(db, 'users'), (snapshot) => {
      const allUsers = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
      setStudents(allUsers.filter(u => u.role === 'student' || u.role === 'parent'));
      setStaff(allUsers.filter(u => ['admin', 'director', 'teacher'].includes(u.role)));
    }, (err) => console.error("Firestore Error:", err));

    const unsubscribeSettings = onSnapshot(doc(db, 'settings', 'site'), (doc) => {
      if (doc.exists()) setSettings(doc.data());
    });

    const unsubscribeTeam = onSnapshot(collection(db, 'team'), (snapshot) => {
      setTeam(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (err) => console.error("Firestore Error:", err));

    return () => {
      unsubscribeNotices();
      unsubscribeStudents();
      unsubscribeSettings();
      unsubscribeTeam();
    };
  }, [isAdmin]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    // 1. Check hardcoded admin for emergency
    if (username === 'admin' && password === 'admin12345') {
      localStorage.setItem('admin_session', 'active');
      localStorage.setItem('admin_role', 'admin');
      setIsAdmin(true);
      setUserRole('admin');
      setUser({ email: 'admin@escola.com', displayName: 'Administrador' } as any);
      setError(null);
      return;
    }

    // 2. Check Firestore for other staff
    try {
      const { getDocs, where } = await import('firebase/firestore');
      const q = query(collection(db, 'users'), where('email', '==', username), where('password', '==', password));
      const snapshot = await getDocs(q);
      
      if (!snapshot.empty) {
        const userData = snapshot.docs[0].data();
        if (['admin', 'director', 'teacher'].includes(userData.role)) {
          localStorage.setItem('admin_session', 'active');
          localStorage.setItem('admin_role', userData.role);
          localStorage.setItem('admin_email', userData.email);
          setIsAdmin(true);
          setUserRole(userData.role);
          setUser({ email: userData.email, displayName: userData.name } as any);
          setUserProfile(userData);
          setError(null);
        } else {
          setError("Acesso negado. Este painel é apenas para equipe escolar.");
        }
      } else {
        setError("Usuário ou senha incorretos.");
      }
    } catch (err) {
      console.error("Login Error:", err);
      setError("Erro ao autenticar. Tente novamente.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_session');
    setIsAdmin(false);
    setUser(null);
  };

  const handleDeleteNotice = async (id: string) => {
    if (!window.confirm("Tem certeza que deseja excluir este aviso?")) return;
    try {
      await deleteDoc(doc(db, 'notices', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `notices/${id}`);
    }
  };

  const handleSaveNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const noticeData = {
      title: formData.get('title') as string,
      content: formData.get('content') as string,
      category: formData.get('category') as string,
      date: new Date().toISOString(),
      authorUid: user?.uid
    };

    try {
      if (editingItem) {
        await updateDoc(doc(db, 'notices', editingItem.id), noticeData);
      } else {
        await addDoc(collection(db, 'notices'), noticeData);
      }
      setIsModalOpen(false);
      setEditingItem(null);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'notices');
    }
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const userData = {
      name: formData.get('name') as string,
      email: formData.get('email') as string,
      role: formData.get('role') as string,
      class: formData.get('class') as string,
      studentId: formData.get('studentId') as string,
      age: parseInt(formData.get('age') as string) || 0,
      assignedClass: formData.get('assignedClass') as string || '',
      password: formData.get('password') as string || '123456',
    };

    try {
      if (editingItem) {
        await updateDoc(doc(db, 'users', editingItem.id), userData);
      } else {
        await addDoc(collection(db, 'users'), userData);
      }
      setIsModalOpen(false);
      setEditingItem(null);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'users');
    }
  };

  const handleSaveTeamMember = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const memberData = {
      name: formData.get('name') as string,
      role: formData.get('role') as string,
      photoUrl: formData.get('photoUrl') as string,
      showOnHome: formData.get('showOnHome') === 'on',
    };

    try {
      if (editingItem) {
        await updateDoc(doc(db, 'team', editingItem.id), memberData);
      } else {
        await addDoc(collection(db, 'team'), memberData);
      }
      setIsModalOpen(false);
      setEditingItem(null);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'team');
    }
  };

  const handleDeleteTeamMember = async (id: string) => {
    if (!window.confirm("Tem certeza que deseja excluir este membro da equipe?")) return;
    try {
      await deleteDoc(doc(db, 'team', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `team/${id}`);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const newSettings = {
      headerImage: formData.get('headerImage') as string,
      siteName: formData.get('siteName') as string,
    };

    try {
      await setDoc(doc(db, 'settings', 'site'), newSettings, { merge: true });
      alert("Configurações salvas com sucesso!");
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'settings');
    }
  };

  const filteredStudents = students.filter(s => {
    const matchesName = s.name.toLowerCase().includes(filterName.toLowerCase());
    const matchesClass = filterClass ? s.class === filterClass : true;
    
    // RBAC: Teachers only see their assigned class
    if (userRole === 'teacher') {
      const teacherAssignedClass = userProfile?.assignedClass || ''; 
      return matchesName && s.class === teacherAssignedClass;
    }
    
    return matchesName && matchesClass;
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center p-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-8 rounded-3xl shadow-2xl w-full max-w-md"
        >
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gray-900 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Settings className="text-white" size={32} />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">Painel Administrativo</h2>
            <p className="text-gray-500">Acesso restrito à equipe escolar</p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-xl flex items-center gap-2 text-sm">
              <AlertCircle size={16} />
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Usuário</label>
              <input 
                type="text" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-gray-900 transition-all"
                placeholder="admin"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Senha</label>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-gray-900 transition-all"
                placeholder="••••••••"
                required
              />
            </div>
            <button 
              type="submit"
              className="w-full bg-gray-900 text-white font-bold py-4 rounded-xl hover:bg-black transition-all flex items-center justify-center gap-3"
            >
              Entrar no Painel
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-900 text-white flex flex-col sticky top-0 h-screen">
        <div className="p-8">
          <h1 className="text-xl font-black tracking-tighter">ADMIN PANEL</h1>
        </div>
          <nav className="flex-1 px-4 space-y-2">
          {[
            { id: 'notices', icon: <Bell size={20} />, label: 'Avisos', roles: ['admin', 'director', 'teacher'] },
            { id: 'students', icon: <Users size={20} />, label: 'Alunos', roles: ['admin', 'director', 'teacher'] },
            { id: 'staff', icon: <ShieldCheck size={20} />, label: 'Usuários', roles: ['admin', 'director'] },
            { id: 'team', icon: <Users size={20} />, label: 'Equipe do Site', roles: ['admin', 'director'] },
            { id: 'settings', icon: <Settings size={20} />, label: 'Configurações', roles: ['admin', 'director'] },
          ].filter(item => item.roles.includes(userRole)).map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                activeTab === item.id ? 'bg-white/10 text-white' : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {item.icon}
              <span className="font-bold">{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="p-6 border-t border-white/5">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 text-gray-400 hover:text-red-400 transition-colors"
          >
            <LogOut size={20} />
            <span className="font-bold">Sair</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-12 overflow-y-auto">
        <header className="flex justify-between items-center mb-12">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">
              {activeTab === 'notices' ? 'Gerenciar Avisos' : 
               activeTab === 'students' ? 'Gerenciar Alunos' : 
               activeTab === 'staff' ? 'Gerenciar Usuários' : 
               activeTab === 'team' ? 'Equipe do Site' :
               'Configurações'}
            </h2>
            <p className="text-gray-500">
              {activeTab === 'notices' ? 'Publique comunicados para toda a escola.' : 
               activeTab === 'students' ? 'Cadastre e acompanhe o desempenho dos alunos.' :
               activeTab === 'staff' ? 'Gerencie permissões de professores e diretores.' :
               activeTab === 'team' ? 'Gerencie os membros da equipe que aparecem no site.' :
               'Ajuste as informações visuais do site.'}
            </p>
          </div>
          {(activeTab === 'notices' || activeTab === 'students' || activeTab === 'staff' || activeTab === 'team') && (
            <button 
              onClick={() => { 
                setEditingItem(null); 
                setModalType(activeTab === 'notices' ? 'notice' : activeTab === 'students' ? 'student' : activeTab === 'staff' ? 'staff' : 'team');
                setIsModalOpen(true); 
              }}
              className="bg-school-orange text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-orange-600 transition-all shadow-lg shadow-orange-500/20"
            >
              <Plus size={20} />
              {activeTab === 'notices' ? 'Novo Aviso' : activeTab === 'students' ? 'Novo Aluno' : activeTab === 'staff' ? 'Novo Usuário' : 'Novo Membro'}
            </button>
          )}
        </header>

        {activeTab === 'notices' && (
          <div className="grid gap-6">
            {notices.map((notice) => (
              <div key={notice.id} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex justify-between items-center">
                <div>
                  <h4 className="font-bold text-gray-900">{notice.title}</h4>
                  <p className="text-sm text-gray-400">
                    Publicado em {new Date(notice.date).toLocaleDateString('pt-BR')} • Categoria: {notice.category}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => { setEditingItem(notice); setModalType('notice'); setIsModalOpen(true); }}
                    className="p-2 text-gray-400 hover:text-school-blue transition-colors"
                  >
                    <FileText size={20} />
                  </button>
                  <button 
                    onClick={() => handleDeleteNotice(notice.id)}
                    className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'students' && (
          <div className="space-y-6">
            {/* Filters */}
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-wrap gap-4 items-end">
              <div className="flex-1 min-w-[200px]">
                <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Buscar por Nome</label>
                <input 
                  type="text"
                  value={filterName}
                  onChange={(e) => setFilterName(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border border-gray-100 focus:border-school-blue outline-none"
                  placeholder="Nome do aluno..."
                />
              </div>
              <div className="w-48">
                <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Turma</label>
                <select 
                  value={filterClass}
                  onChange={(e) => setFilterClass(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border border-gray-100 focus:border-school-blue outline-none"
                >
                  <option value="">Todas</option>
                  <option value="Educação Infantil">Educação Infantil</option>
                  <option value="1º Ano">1º Ano</option>
                  <option value="2º Ano">2º Ano</option>
                  <option value="8º Ano A">8º Ano A</option>
                </select>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Aluno</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Idade</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Turma</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filteredStudents.map((student) => (
                    <tr key={student.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <p className="font-bold text-gray-700">{student.name}</p>
                        <p className="text-xs text-gray-400">{student.email}</p>
                      </td>
                      <td className="px-6 py-4 text-gray-500">{student.age || '--'} anos</td>
                      <td className="px-6 py-4">
                        <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-bold">
                          {student.class || 'N/A'}
                        </span>
                      </td>
                      <td className="px-6 py-4 flex gap-2">
                        <button 
                          onClick={() => { setEditingItem(student); setModalType('student'); setIsModalOpen(true); }}
                          className="text-school-blue font-bold text-sm hover:underline"
                        >
                          Editar
                        </button>
                        <button className="text-school-orange font-bold text-sm hover:underline">Notas</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'staff' && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Nome</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Cargo</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Atribuição</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {staff.map((member) => (
                  <tr key={member.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-bold text-gray-700">{member.name}</p>
                      <p className="text-xs text-gray-400">{member.email}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        member.role === 'admin' ? 'bg-red-100 text-red-600' : 
                        member.role === 'director' ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'
                      }`}>
                        {member.role === 'admin' ? 'Admin' : member.role === 'director' ? 'Diretor' : 'Professor'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-500">{member.assignedClass || '--'}</td>
                    <td className="px-6 py-4">
                      <button 
                        onClick={() => { setEditingItem(member); setModalType('staff'); setIsModalOpen(true); }}
                        className="text-school-blue font-bold text-sm hover:underline"
                      >
                        Editar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'team' && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {team.map((member) => (
              <div key={member.id} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col gap-4">
                <div className="flex items-center gap-4">
                  <img 
                    src={member.photoUrl || "https://via.placeholder.com/150"} 
                    alt={member.name} 
                    className="w-16 h-16 rounded-full object-cover border-2 border-school-orange"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <h4 className="font-bold text-gray-900">{member.name}</h4>
                    <p className="text-sm text-gray-500">{member.role}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-gray-50">
                  <span className={`text-xs font-bold px-3 py-1 rounded-full ${member.showOnHome ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}>
                    {member.showOnHome ? 'Na Home' : 'Oculto'}
                  </span>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => { setEditingItem(member); setModalType('team'); setIsModalOpen(true); }}
                      className="p-2 text-gray-400 hover:text-school-blue transition-colors"
                    >
                      <FileText size={20} />
                    </button>
                    <button 
                      onClick={() => handleDeleteTeamMember(member.id)}
                      className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="max-w-3xl space-y-8">
            <div className="bg-white p-10 rounded-[40px] border border-gray-100 shadow-sm">
              <h3 className="text-xl font-bold mb-6">Configurações Gerais</h3>
              <form onSubmit={handleSaveSettings} className="space-y-8">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-4">Imagem de Fundo do Topo (Hero)</label>
                  <div className="space-y-4">
                    <input 
                      name="headerImage"
                      defaultValue={settings?.headerImage}
                      placeholder="URL da imagem (Unsplash, etc)"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-school-orange transition-all"
                    />
                    {settings?.headerImage && (
                      <img src={settings.headerImage} className="w-full h-32 object-cover rounded-xl border" referrerPolicy="no-referrer" />
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-4">Nome do Colégio</label>
                  <input 
                    name="siteName"
                    defaultValue={settings?.siteName}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-school-orange transition-all"
                  />
                </div>

                <button className="w-full bg-gray-900 text-white font-bold py-4 rounded-xl hover:bg-black transition-all flex items-center justify-center gap-3">
                  <Save size={20} />
                  Salvar Configurações
                </button>
              </form>
            </div>

            <div className="bg-white p-10 rounded-[40px] border border-gray-100 shadow-sm">
              <h3 className="text-xl font-bold mb-6">Galeria de Fotos (Estrutura)</h3>
              <div className="space-y-6">
                <div className="flex gap-4">
                  <input 
                    type="text"
                    value={newGalleryUrl}
                    onChange={(e) => setNewGalleryUrl(e.target.value)}
                    placeholder="URL da nova imagem..."
                    className="flex-1 px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-school-orange transition-all"
                  />
                  <button 
                    onClick={async () => {
                      if (!newGalleryUrl) return;
                      const updatedGallery = [...(settings.gallery || []), newGalleryUrl];
                      await updateDoc(doc(db, 'settings', 'site'), { gallery: updatedGallery });
                      setNewGalleryUrl('');
                    }}
                    className="bg-school-blue text-white px-6 py-3 rounded-xl font-bold"
                  >
                    Adicionar
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  {settings.gallery?.map((url: string, idx: number) => (
                    <div key={idx} className="relative group">
                      <img src={url} className="w-full h-24 object-cover rounded-xl border" referrerPolicy="no-referrer" />
                      <button 
                        onClick={async () => {
                          const updatedGallery = settings.gallery.filter((_: any, i: number) => i !== idx);
                          await updateDoc(doc(db, 'settings', 'site'), { gallery: updatedGallery });
                        }}
                        className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Modals */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white w-full max-w-2xl rounded-[40px] p-10 relative z-10 shadow-2xl max-h-[90vh] overflow-y-auto"
            >
              <button 
                onClick={() => setIsModalOpen(false)}
                className="absolute top-8 right-8 text-gray-400 hover:text-gray-900"
              >
                <X size={24} />
              </button>
              
              <h3 className="text-2xl font-bold text-gray-900 mb-8">
                {editingItem ? 'Editar' : 'Novo'} {modalType === 'notice' ? 'Aviso' : modalType === 'student' ? 'Aluno' : modalType === 'staff' ? 'Usuário' : 'Membro da Equipe'}
              </h3>

              {modalType === 'notice' ? (
                <form onSubmit={handleSaveNotice} className="space-y-6">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Título</label>
                    <input 
                      name="title"
                      defaultValue={editingItem?.title}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-school-orange transition-all"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Categoria</label>
                    <select 
                      name="category"
                      defaultValue={editingItem?.category || 'Aviso'}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-school-orange transition-all"
                    >
                      <option value="Aviso">Aviso</option>
                      <option value="Evento">Evento</option>
                      <option value="Informativo">Informativo</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Conteúdo</label>
                    <textarea 
                      name="content"
                      defaultValue={editingItem?.content}
                      rows={5}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-school-orange transition-all resize-none"
                      required
                    />
                  </div>
                  <button className="w-full bg-school-orange text-white font-bold py-4 rounded-xl hover:bg-orange-600 transition-all shadow-lg shadow-orange-500/20">
                    Salvar Comunicado
                  </button>
                </form>
              ) : modalType === 'team' ? (
                <form onSubmit={handleSaveTeamMember} className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Nome Completo</label>
                      <input 
                        name="name"
                        defaultValue={editingItem?.name}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-school-orange transition-all"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Função/Cargo</label>
                      <input 
                        name="role"
                        defaultValue={editingItem?.role}
                        placeholder="Ex: Diretor Pedagógico"
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-school-orange transition-all"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">URL da Foto</label>
                    <input 
                      name="photoUrl"
                      defaultValue={editingItem?.photoUrl}
                      placeholder="https://..."
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-school-orange transition-all"
                      required
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <input 
                      type="checkbox"
                      name="showOnHome"
                      id="showOnHome"
                      defaultChecked={editingItem?.showOnHome}
                      className="w-5 h-5 rounded border-gray-300 text-school-orange focus:ring-school-orange"
                    />
                    <label htmlFor="showOnHome" className="text-sm font-bold text-gray-700">Mostrar na Home do Site</label>
                  </div>
                  <button className="w-full bg-school-orange text-white font-bold py-4 rounded-xl hover:bg-orange-600 transition-all shadow-lg shadow-orange-500/20">
                    Salvar Membro da Equipe
                  </button>
                </form>
              ) : (
                <form onSubmit={handleSaveUser} className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Nome Completo</label>
                      <input 
                        name="name"
                        defaultValue={editingItem?.name}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-school-blue transition-all"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">E-mail</label>
                      <input 
                        name="email"
                        type="email"
                        defaultValue={editingItem?.email}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-school-blue transition-all"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Senha de Acesso</label>
                      <input 
                        name="password"
                        type="text"
                        defaultValue={editingItem?.password || '123456'}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-school-blue transition-all"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Papel/Cargo</label>
                      <select 
                        name="role"
                        defaultValue={editingItem?.role || (modalType === 'student' ? 'student' : 'teacher')}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-school-blue transition-all"
                      >
                        {modalType === 'student' ? (
                          <>
                            <option value="student">Aluno</option>
                            <option value="parent">Responsável</option>
                          </>
                        ) : (
                          <>
                            <option value="teacher">Professor</option>
                            <option value="director">Diretor</option>
                            <option value="admin">Administrador</option>
                          </>
                        )}
                      </select>
                    </div>
                    {modalType === 'student' ? (
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Turma</label>
                        <select 
                          name="class"
                          defaultValue={editingItem?.class}
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-school-blue transition-all"
                        >
                          <option value="Educação Infantil">Educação Infantil</option>
                          <option value="1º Ano">1º Ano</option>
                          <option value="2º Ano">2º Ano</option>
                          <option value="8º Ano A">8º Ano A</option>
                        </select>
                      </div>
                    ) : (
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Turma Atribuída (Professores)</label>
                        <input 
                          name="assignedClass"
                          defaultValue={editingItem?.assignedClass}
                          placeholder="Ex: 8º Ano A"
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-school-blue transition-all"
                        />
                      </div>
                    )}
                  </div>

                  {modalType === 'student' && (
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Matrícula</label>
                        <input 
                          name="studentId"
                          defaultValue={editingItem?.studentId}
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-school-blue transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Idade</label>
                        <input 
                          name="age"
                          type="number"
                          defaultValue={editingItem?.age}
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-school-blue transition-all"
                        />
                      </div>
                    </div>
                  )}

                  <button className="w-full bg-school-blue text-white font-bold py-4 rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20">
                    Salvar Cadastro
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
