import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { LogIn, FileText, Bell, User, LogOut, ChevronRight, AlertCircle } from 'lucide-react';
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
  where, 
  onSnapshot, 
  doc, 
  getDoc,
  orderBy,
  limit
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';

export const Portal = () => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<any>(null);
  const [notices, setNotices] = useState<any[]>([]);
  const [grades, setGrades] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    // Check local session
    const session = localStorage.getItem('portal_session');
    if (session === 'active') {
      setUser({ displayName: 'Administrador', uid: 'admin-uid' } as any);
      setProfile({ name: 'Administrador', role: 'admin', class: 'Diretoria' });
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    // We always show notices, even if not logged in (public)
    const noticesQuery = query(collection(db, 'notices'), orderBy('date', 'desc'), limit(5));
    const unsubscribeNotices = onSnapshot(noticesQuery, (snapshot) => {
      setNotices(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (err) => console.error("Firestore Error (Notices):", err));

    let unsubscribeGrades = () => {};
    if (profile?.studentId) {
      const gradesQuery = query(collection(db, 'grades'), where('studentId', '==', profile.studentId));
      unsubscribeGrades = onSnapshot(gradesQuery, (snapshot) => {
        setGrades(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      }, (err) => console.error("Firestore Error (Grades):", err));
    }

    return () => {
      unsubscribeNotices();
      unsubscribeGrades();
    };
  }, [profile]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    // 1. Check hardcoded admin for emergency
    if (username === 'admin' && password === 'admin12345') {
      localStorage.setItem('portal_session', 'active');
      localStorage.setItem('portal_role', 'admin');
      setUser({ displayName: 'Administrador', uid: 'admin-uid' } as any);
      setProfile({ name: 'Administrador', role: 'admin', class: 'Diretoria' });
      setError(null);
      return;
    }

    // 2. Check Firestore for students/parents
    try {
      const { getDocs, where } = await import('firebase/firestore');
      const q = query(collection(db, 'users'), where('email', '==', username), where('password', '==', password));
      const snapshot = await getDocs(q);
      
      if (!snapshot.empty) {
        const userData = snapshot.docs[0].data();
        localStorage.setItem('portal_session', 'active');
        localStorage.setItem('portal_role', userData.role);
        localStorage.setItem('portal_email', userData.email);
        setUser({ displayName: userData.name, uid: snapshot.docs[0].id } as any);
        setProfile(userData);
        setError(null);
      } else {
        setError("Usuário ou senha incorretos.");
      }
    } catch (err) {
      console.error("Login Error:", err);
      setError("Erro ao autenticar. Tente novamente.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('portal_session');
    setUser(null);
    setProfile(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-school-orange"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 w-full max-w-md"
        >
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-school-orange/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <LogIn className="text-school-orange" size={32} />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">Portal do Aluno</h2>
            <p className="text-gray-500">Acesse boletins e comunicados</p>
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
                className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-school-orange transition-all"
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
                className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:border-school-orange transition-all"
                placeholder="••••••••"
                required
              />
            </div>
            <button 
              type="submit"
              className="w-full bg-school-orange text-white font-bold py-4 rounded-xl hover:bg-orange-600 transition-all shadow-lg shadow-orange-500/20 flex items-center justify-center gap-3"
            >
              Entrar no Portal
            </button>
          </form>
          
          <p className="text-center text-sm text-gray-400 mt-6">
            Acesso exclusivo para pais e alunos matriculados.
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Portal Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-school-blue rounded-full flex items-center justify-center text-white font-bold">
              {profile?.name?.[0] || 'U'}
            </div>
            <div>
              <p className="font-bold text-gray-900">{profile?.name || user.displayName}</p>
              <p className="text-xs text-gray-500">{profile?.class || 'Estudante'}</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="p-2 text-gray-400 hover:text-red-500 transition-colors"
          >
            <LogOut size={20} />
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 md:p-12">
        <div className="grid md:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="md:col-span-2 space-y-8">
            <section>
              <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <Bell size={20} className="text-school-orange" />
                Comunicados Recentes
              </h3>
              <div className="space-y-4">
                {notices.length > 0 ? notices.map((notice) => (
                  <div key={notice.id} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all">
                    <p className="text-xs font-bold text-school-orange mb-2">
                      {notice.date ? new Date(notice.date).toLocaleDateString('pt-BR') : 'Recent'}
                    </p>
                    <h4 className="font-bold text-gray-900 mb-2">{notice.title}</h4>
                    <p className="text-gray-600 text-sm leading-relaxed">
                      {notice.content}
                    </p>
                  </div>
                )) : (
                  <p className="text-gray-400 italic">Nenhum comunicado recente.</p>
                )}
              </div>
            </section>

            <section>
              <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <FileText size={20} className="text-school-blue" />
                Boletins e Notas
              </h3>
              {profile?.studentId ? (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                  <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b border-gray-100">
                      <tr>
                        <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Disciplina</th>
                        <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Nota</th>
                        <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Faltas</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {grades.length > 0 ? grades.map((item) => (
                        <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                          <td className="px-6 py-4 font-bold text-gray-700">{item.subject}</td>
                          <td className="px-6 py-4 font-bold text-school-blue">{item.score}</td>
                          <td className="px-6 py-4 text-gray-500">{item.absences || 0}</td>
                        </tr>
                      )) : (
                        <tr>
                          <td colSpan={3} className="px-6 py-8 text-center text-gray-400 italic">
                            Nenhuma nota lançada ainda.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100 text-blue-700 text-sm">
                  Vincule sua matrícula para visualizar suas notas.
                </div>
              )}
            </section>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            <div className="bg-school-orange text-white p-8 rounded-3xl shadow-lg shadow-orange-500/20">
              <h4 className="font-bold text-lg mb-4">Próximos Eventos</h4>
              <div className="space-y-4">
                <div className="flex gap-4">
                  <div className="bg-white/20 px-3 py-2 rounded-xl text-center min-w-[50px]">
                    <p className="text-xs font-bold">MAR</p>
                    <p className="text-xl font-black">20</p>
                  </div>
                  <p className="text-sm font-medium">Prova de Biologia - Unidade 1</p>
                </div>
                <div className="flex gap-4">
                  <div className="bg-white/20 px-3 py-2 rounded-xl text-center min-w-[50px]">
                    <p className="text-xs font-bold">MAR</p>
                    <p className="text-xl font-black">25</p>
                  </div>
                  <p className="text-sm font-medium">Entrega do Trabalho de Artes</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
              <h4 className="font-bold text-gray-900 mb-4">Documentos</h4>
              <ul className="space-y-3">
                {['Calendário Escolar 2024', 'Lista de Materiais', 'Regimento Interno'].map((doc, i) => (
                  <li key={i}>
                    <button className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 transition-all group">
                      <span className="text-sm font-medium text-gray-600 group-hover:text-school-blue">{doc}</span>
                      <ChevronRight size={16} className="text-gray-300 group-hover:text-school-blue" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
