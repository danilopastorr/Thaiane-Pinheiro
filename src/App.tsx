import React, { useState, useEffect } from 'react';
import { 
  GraduationCap, 
  Users, 
  Target, 
  Heart, 
  BookOpen, 
  Trophy, 
  Cpu, 
  ChevronRight, 
  Mail, 
  Phone, 
  MapPin, 
  Instagram, 
  Menu, 
  X,
  FileText,
  Clock,
  CheckCircle2,
  MessageSquare,
  Send,
  Calendar,
  LogIn,
  ShieldCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { HashLink } from 'react-router-hash-link';
import { collection, query, orderBy, limit, onSnapshot, doc, where } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { Portal } from './components/Portal';
import { AdminDashboard } from './components/AdminDashboard';

// --- Components ---

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const isHome = location.pathname === '/';

  const navLinks = [
    { name: 'Início', href: '/#inicio' },
    { name: 'Sobre', href: '/#sobre' },
    { name: 'Ensino', href: '/#ensino' },
    { name: 'Avisos', href: '/#avisos' },
    { name: 'Estrutura', href: '/#estrutura' },
    { name: 'Contato', href: '/#contato' },
  ];

  if (!isHome) return null;

  return (
    <nav className="fixed top-0 w-full z-50 bg-white/90 backdrop-blur-xl border-b border-gray-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-6 md:px-12 h-20 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <img 
            src="https://www.colegiothaianepinheiro.com.br/img/colegio-thaiane-pinheiro.png" 
            alt="Colégio Thaiane Pinheiro" 
            className="h-10 md:h-12 object-contain"
            referrerPolicy="no-referrer"
          />
        </Link>

        {/* Desktop Nav */}
        <div className="hidden lg:flex items-center gap-8">
          {navLinks.map((link) => (
            <HashLink 
              smooth
              key={link.name} 
              to={link.href}
              className="text-sm font-semibold text-gray-600 hover:text-school-orange transition-colors"
            >
              {link.name}
            </HashLink>
          ))}
          <div className="h-6 w-px bg-gray-200 mx-2" />
          <Link 
            to="/portal"
            className="flex items-center gap-2 text-sm font-bold text-school-blue hover:text-blue-700 transition-colors"
          >
            <LogIn size={18} />
            Portal do Aluno
          </Link>
          <a 
            href="https://wa.me/5575992490016" 
            target="_blank" 
            rel="noopener noreferrer"
            className="bg-school-orange text-white px-6 py-2.5 rounded-full text-sm font-bold hover:bg-orange-600 transition-all shadow-md hover:shadow-orange-500/20 flex items-center gap-2"
          >
            <Calendar size={16} />
            Agende uma Visita
          </a>
        </div>

        {/* Mobile Toggle */}
        <button className="lg:hidden p-2 text-school-orange" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="lg:hidden bg-white border-b border-gray-100 overflow-hidden"
          >
            <div className="flex flex-col p-6 gap-4">
              {navLinks.map((link) => (
                <HashLink 
                  smooth
                  key={link.name} 
                  to={link.href}
                  onClick={() => setIsOpen(false)}
                  className="text-lg font-bold py-2 border-b border-gray-50 text-gray-700"
                >
                  {link.name}
                </HashLink>
              ))}
              <Link 
                to="/portal"
                onClick={() => setIsOpen(false)}
                className="text-lg font-bold py-2 border-b border-gray-50 text-school-blue flex items-center gap-2"
              >
                <LogIn size={20} />
                Portal do Aluno
              </Link>
              <a 
                href="https://wa.me/5575992490016" 
                className="bg-school-orange text-white px-6 py-4 rounded-2xl text-center font-bold mt-2"
              >
                Agende uma Visita
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const Hero = () => {
  const [settings, setSettings] = useState<any>(null);

  useEffect(() => {
    const unsubscribe = onSnapshot(doc(db, 'settings', 'site'), (doc) => {
      if (doc.exists()) setSettings(doc.data());
    });
    return () => unsubscribe();
  }, []);

  const bgImage = settings?.headerImage || "https://www.colegiothaianepinheiro.com.br/img/colegio-section.jpg";

  return (
    <section id="inicio" className="relative pt-32 pb-20 md:pt-56 md:pb-48 overflow-hidden bg-gray-900">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0">
        <img 
          src={bgImage} 
          alt="School Background" 
          className="w-full h-full object-cover opacity-30"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-gray-900 via-gray-900/80 to-transparent" />
      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
        <div className="max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-2 bg-school-orange/20 text-school-orange px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider mb-8 border border-school-orange/30">
              <Clock size={14} />
              Mais de 30 Anos de Tradição
            </div>
            <h1 className="text-5xl md:text-8xl font-black text-white leading-[1.05] mb-8 tracking-tighter">
              Educação que <br />
              <span className="text-school-orange">Ilumina</span> <br />
              o Caminho.
            </h1>
            <p className="text-xl md:text-2xl text-gray-300 mb-12 max-w-2xl leading-relaxed font-light">
              No Colégio Thaiane Pinheiro, preparamos mentes brilhantes para os desafios de um mundo em constante evolução.
            </p>
            <div className="flex flex-col sm:flex-row gap-6">
              <motion.a 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                href="https://wa.me/5575992490016" 
                className="bg-school-orange text-white px-10 py-5 rounded-2xl font-bold text-xl hover:bg-orange-600 transition-all shadow-2xl shadow-orange-500/40 text-center"
              >
                Matrículas Abertas
              </motion.a>
              <motion.a 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                href="#sobre" 
                className="bg-white/10 backdrop-blur-md border border-white/20 text-white px-10 py-5 rounded-2xl font-bold text-xl hover:bg-white/20 transition-all text-center"
              >
                Conheça Nossa História
              </motion.a>
            </div>
          </motion.div>
        </div>
      </div>

    </section>
  );
};

const About = () => {
  const [team, setTeam] = useState<any[]>([]);
  const values = [
    { icon: <Target className="text-white" />, title: 'Missão', desc: 'Educar o ser humano, respeitando a sua individualidade e potencial.', color: 'bg-school-blue' },
    { icon: <Users className="text-white" />, title: 'Visão', desc: 'Ser referência em humanização, aprendizagem e cultura.', color: 'bg-school-green' },
    { icon: <Heart className="text-white" />, title: 'Valores', desc: 'Amor à vida, ética, compromisso e solidariedade.', color: 'bg-school-orange' },
  ];

  useEffect(() => {
    const q = query(collection(db, 'team'), where('showOnHome', '==', true));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setTeam(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'team'));
    return () => unsubscribe();
  }, []);

  return (
    <section id="sobre" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="grid md:grid-cols-2 gap-20 items-center mb-24">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl md:text-6xl font-bold mb-8 text-gray-900 leading-tight tracking-tight">
              Excelência que vem de <br />
              <span className="text-school-orange">Gerações.</span>
            </h2>
            <p className="text-gray-600 leading-relaxed mb-6 text-xl">
              O Colégio Thaiane Pinheiro nasceu com o compromisso de oferecer uma educação de qualidade, pautada na responsabilidade, no acolhimento e na formação integral dos alunos.
            </p>
            <p className="text-gray-600 leading-relaxed mb-10 text-xl">
              Ao longo de mais de 30 anos, consolidamos nossa trajetória educacional, ampliando nossos segmentos de ensino e fortalecendo nossa atuação em Feira de Santana.
            </p>
            <div className="grid grid-cols-2 gap-6">
              <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100">
                <p className="text-4xl font-black text-school-orange mb-2">30+</p>
                <p className="text-sm font-bold text-gray-500 uppercase">Anos de História</p>
              </div>
              <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100">
                <p className="text-4xl font-black text-school-blue mb-2">100%</p>
                <p className="text-sm font-bold text-gray-500 uppercase">Comprometimento</p>
              </div>
            </div>
          </motion.div>
          <div className="relative">
            <img 
              src="https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&q=80" 
              className="rounded-[40px] shadow-2xl w-full h-[600px] object-cover" 
              referrerPolicy="no-referrer" 
            />
            <div className="absolute -bottom-10 -left-10 bg-white p-8 rounded-3xl shadow-2xl border border-gray-100 hidden md:block">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-school-green rounded-full flex items-center justify-center text-white">
                  <CheckCircle2 size={24} />
                </div>
                <div>
                  <p className="font-bold text-gray-900">Educação Integral</p>
                  <p className="text-sm text-gray-500">Foco no desenvolvimento humano</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-24">
          {values.map((item, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              className="bg-gray-50 p-10 rounded-[40px] border border-gray-100 hover:bg-white hover:shadow-xl transition-all group"
            >
              <div className={`${item.color} w-16 h-16 rounded-2xl flex items-center justify-center mb-8 shadow-lg group-hover:scale-110 transition-transform`}>
                {item.icon}
              </div>
              <h3 className="text-2xl font-bold mb-4 text-gray-900">{item.title}</h3>
              <p className="text-gray-600 leading-relaxed text-lg">{item.desc}</p>
            </motion.div>
          ))}
        </div>

        {/* Team Section */}
        {team.length > 0 && (
          <div className="mt-32">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">Nossa Equipe</h2>
              <p className="text-gray-500 text-lg">Conheça os profissionais que fazem a diferença no dia a dia do colégio.</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {team.map((member, idx) => (
                <motion.div 
                  key={member.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  className="text-center group"
                >
                  <div className="relative mb-6 inline-block">
                    <div className="absolute inset-0 bg-school-orange rounded-full scale-105 opacity-0 group-hover:opacity-100 transition-all duration-300 blur-md" />
                    <img 
                      src={member.photoUrl} 
                      alt={member.name} 
                      className="w-32 h-32 md:w-48 md:h-48 rounded-full object-cover border-4 border-white shadow-xl relative z-10"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <h4 className="text-xl font-bold text-gray-900 mb-1">{member.name}</h4>
                  <p className="text-school-orange font-semibold text-sm uppercase tracking-wider">{member.role}</p>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

const Notices = () => {
  const [notices, setNotices] = useState<any[]>([]);

  useEffect(() => {
    const q = query(collection(db, 'notices'), orderBy('date', 'desc'), limit(3));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setNotices(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'notices'));
    return () => unsubscribe();
  }, []);

  return (
    <section id="avisos" className="py-24 bg-gray-50">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
          <div>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4 tracking-tight">Mural de Avisos</h2>
            <p className="text-gray-600 text-lg">Fique por dentro das últimas atualizações do colégio.</p>
          </div>
          <Link to="/portal" className="bg-white text-school-blue border border-gray-200 px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:border-school-blue transition-all">
            Ver todos os avisos <ChevronRight size={20} />
          </Link>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {notices.length > 0 ? notices.map((notice, idx) => (
            <motion.div 
              key={notice.id}
              whileHover={{ y: -10 }}
              className="p-8 rounded-[32px] border border-gray-100 bg-white shadow-sm hover:shadow-2xl transition-all"
            >
              <div className="flex items-center gap-3 mb-6">
                <span className="bg-school-orange/10 text-school-orange px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
                  {notice.category}
                </span>
                <span className="text-xs text-gray-400 font-bold flex items-center gap-1">
                  <Calendar size={14} /> {notice.date ? new Date(notice.date).toLocaleDateString('pt-BR') : 'Recent'}
                </span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-6 leading-tight">
                {notice.title}
              </h3>
              <Link to="/portal" className="text-sm font-bold text-school-blue hover:underline flex items-center gap-1">
                Ler comunicado completo <ChevronRight size={14} />
              </Link>
            </motion.div>
          )) : (
            <div className="col-span-3 text-center py-12 text-gray-400 italic">
              Nenhum aviso publicado no momento.
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

const Structure = () => {
  const [settings, setSettings] = useState<any>(null);

  useEffect(() => {
    const unsubscribe = onSnapshot(doc(db, 'settings', 'site'), (doc) => {
      if (doc.exists()) setSettings(doc.data());
    });
    return () => unsubscribe();
  }, []);

  const defaultImages = [
    'https://images.unsplash.com/photo-1541339907198-e08756eaa589?auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1523050853063-91589486016d?auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&q=80',
  ];

  const images = settings?.gallery?.length > 0 ? settings.gallery : defaultImages;

  return (
    <section id="estrutura" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-8">
          <div className="max-w-xl">
            <h2 className="text-4xl md:text-5xl font-bold mb-6 leading-tight tracking-tight">Nossa Estrutura</h2>
            <p className="text-gray-600 text-xl">Ambientes modernos, seguros e planejados para oferecer a melhor experiência de aprendizado.</p>
          </div>
          <motion.a 
            whileHover={{ x: 5 }}
            href="#" 
            className="text-school-blue font-bold flex items-center gap-2 hover:underline text-lg"
          >
            Ver galeria completa <ChevronRight size={24} />
          </motion.a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {images.map((img, idx) => (
            <motion.div 
              key={idx}
              whileHover={{ scale: 1.03 }}
              className="rounded-[32px] overflow-hidden shadow-lg border border-gray-100 group relative"
            >
              <img src={img} className="w-full h-80 object-cover transition-transform duration-500 group-hover:scale-110" referrerPolicy="no-referrer" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-8">
                <p className="text-white font-bold text-lg">Ambiente de Aprendizado</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const Testimonials = () => {
  const reviews = [
    { name: 'Ana Souza', role: 'Mãe de Aluno', text: 'O acolhimento do colégio é diferenciado. Meu filho se sente em casa e o aprendizado é visível a cada dia.' },
    { name: 'Ricardo Lima', role: 'Pai de Aluna', text: 'A estrutura e o sistema Etapa dão a segurança que precisamos para o futuro acadêmico da nossa filha.' },
    { name: 'Cláudia Oliveira', role: 'Mãe de Aluno', text: 'As atividades complementares como Robótica e Xadrez são incríveis e agregam muito valor.' },
  ];

  return (
    <section className="py-24 bg-gray-50">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="text-center mb-20">
          <h2 className="text-4xl md:text-6xl font-bold mb-6 tracking-tight">O que dizem os Pais</h2>
          <div className="w-20 h-1.5 bg-school-orange mx-auto rounded-full" />
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {reviews.map((rev, idx) => (
            <motion.div 
              key={idx} 
              whileHover={{ y: -10 }}
              className="bg-white p-10 rounded-[40px] relative border border-gray-100 shadow-sm hover:shadow-xl transition-all"
            >
              <MessageSquare className="absolute top-8 right-8 text-school-orange/10" size={48} />
              <p className="text-gray-600 text-lg mb-8 leading-relaxed italic">"{rev.text}"</p>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-school-orange rounded-xl flex items-center justify-center text-white font-black">
                  {rev.name[0]}
                </div>
                <div>
                  <p className="font-bold text-gray-900">{rev.name}</p>
                  <p className="text-xs text-gray-400 uppercase font-bold tracking-widest">{rev.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const WorkWithUs = () => {
  return (
    <section className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="bg-gray-900 rounded-[60px] p-12 md:p-24 text-white relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-1/2 h-full opacity-20 hidden lg:block">
            <img 
              src="https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&q=80" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="relative z-10 max-w-xl">
            <h2 className="text-4xl md:text-6xl font-bold mb-8 leading-tight">Faça parte da Nossa Equipe</h2>
            <p className="text-gray-400 text-xl mb-12 leading-relaxed">
              Se você é apaixonado por educação e quer transformar vidas, venha trabalhar conosco.
            </p>
            <div className="space-y-6">
              <div className="flex items-center gap-4 p-6 bg-white/5 rounded-3xl border border-white/10">
                <div className="bg-school-orange p-3 rounded-2xl">
                  <Mail className="text-white" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase text-gray-500 mb-1">E-mail para RH</p>
                  <span className="font-bold text-lg">rh@colegiothaianepinheiro.com.br</span>
                </div>
              </div>
              <button className="w-full bg-white text-gray-900 font-bold py-5 rounded-2xl hover:bg-gray-100 transition-all flex items-center justify-center gap-3 text-lg">
                <Send size={20} />
                Enviar Currículo
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const Footer = () => {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');
  const isPortal = location.pathname.startsWith('/portal');

  if (isAdmin || isPortal) return null;

  return (
    <footer id="contato" className="bg-gray-900 text-white pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          <div className="space-y-6">
            <img 
              src="https://www.colegiothaianepinheiro.com.br/img/colegio-thaiane-pinheiro.png" 
              className="h-12 object-contain brightness-0 invert" 
              alt="Logo"
              referrerPolicy="no-referrer"
            />
            <p className="text-gray-400 leading-relaxed">
              Mais de 30 anos formando cidadãos com responsabilidade, ética e excelência pedagógica em Feira de Santana.
            </p>
            <div className="flex gap-4">
              <a href="https://www.instagram.com/colegiothaianepinheiro" className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-school-orange transition-all">
                <Instagram size={20} />
              </a>
              <a href="https://wa.me/5575992490016" className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-green-500 transition-all">
                <Phone size={20} />
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-lg mb-6">Navegação</h4>
            <ul className="space-y-3 text-gray-400">
              <li><HashLink smooth to="/#inicio" className="hover:text-white transition-colors">Início</HashLink></li>
              <li><HashLink smooth to="/#sobre" className="hover:text-white transition-colors">Sobre Nós</HashLink></li>
              <li><HashLink smooth to="/#ensino" className="hover:text-white transition-colors">Segmentos</HashLink></li>
              <li><HashLink smooth to="/#avisos" className="hover:text-white transition-colors">Mural de Avisos</HashLink></li>
              <li><Link to="/portal" className="hover:text-white transition-colors">Portal do Aluno</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-lg mb-6">Contato</h4>
            <ul className="space-y-4 text-gray-400">
              <li className="flex items-start gap-3">
                <Phone size={18} className="text-school-orange mt-1" />
                <span>(75) 3224-2776</span>
              </li>
              <li className="flex items-start gap-3">
                <Mail size={18} className="text-school-orange mt-1" />
                <span className="break-all">atendimento@colegiothaianepinheiro.com.br</span>
              </li>
              <li className="flex items-start gap-3">
                <MapPin size={18} className="text-school-orange mt-1" />
                <span>Av. Antônio Carlos Magalhães, 1628 – Feira de Santana – BA</span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-lg mb-6">Localização</h4>
            <div className="rounded-2xl overflow-hidden h-48 bg-gray-800 border border-gray-700 relative group">
              <div className="w-full h-full flex flex-col items-center justify-center text-gray-500 text-center p-4">
                <MapPin size={32} className="mb-2 text-school-orange" />
                <p className="text-xs font-bold uppercase tracking-widest">Conjunto João Paulo</p>
                <p className="text-xs">Feira de Santana - BA</p>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-gray-800 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-500">
          <p>© {new Date().getFullYear()} Colégio Thaiane Pinheiro. Todos os direitos reservados.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-white">Privacidade</a>
            <a href="#" className="hover:text-white">Termos de Uso</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

const Education = () => {
  const segments = [
    {
      title: 'Educação Infantil',
      subtitle: 'Berçário ao Pré-Escolar',
      desc: 'Desenvolvimento integral da criança em seus aspectos físico, psicológico, intelectual e social. Brincadeiras, descobertas e vínculos afetivos como base da aprendizagem.',
      icon: <Heart size={20} className="text-white" />,
      image: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&q=80&w=800',
      color: 'bg-orange-500'
    },
    {
      title: 'Fundamental I',
      subtitle: '1º ao 5º ano',
      desc: 'Formação do cidadão com pleno domínio da leitura, escrita e raciocínio lógico matemático. Construção de valores, autonomia e pensamento crítico desde a infância.',
      icon: <BookOpen size={20} className="text-white" />,
      image: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&q=80&w=800',
      color: 'bg-school-blue'
    },
    {
      title: 'Fundamental II',
      subtitle: '6º ao 9º ano',
      desc: 'Desenvolvimento de competências e habilidades, estimulando a autonomia e o pensamento crítico. Avaliação processual, simulados e maratona do conhecimento.',
      icon: <Trophy size={20} className="text-white" />,
      image: 'https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?auto=format&fit=crop&q=80&w=800',
      color: 'bg-school-green'
    },
    {
      title: 'Ensino Médio',
      subtitle: '1ª à 3ª série',
      desc: 'Consolidação dos conhecimentos, preparação para o ENEM, vestibulares e para a vida. Formação ética, autonomia intelectual e pensamento crítico.',
      icon: <GraduationCap size={20} className="text-white" />,
      image: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&q=80&w=800',
      color: 'bg-orange-600'
    }
  ];

  return (
    <section id="ensino" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-gray-900">
            Níveis de <span className="text-school-orange">Ensino</span>
          </h2>
          <p className="text-gray-500 text-lg max-w-3xl mx-auto">
            Do berçário ao ensino médio, oferecemos uma educação completa e estruturada para cada fase do desenvolvimento.
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 gap-x-12 gap-y-16">
          {segments.map((seg, idx) => (
            <motion.div 
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              className="group"
            >
              <div className="relative aspect-[16/9] rounded-3xl overflow-hidden mb-6 shadow-lg">
                <img 
                  src={seg.image} 
                  alt={seg.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <div className="absolute bottom-6 left-6 flex items-center gap-4">
                  <div className={`w-12 h-12 ${seg.color} rounded-2xl flex items-center justify-center shadow-lg`}>
                    {seg.icon}
                  </div>
                  <div className="text-white">
                    <h3 className="text-xl font-bold leading-tight">{seg.title}</h3>
                    <p className="text-sm opacity-90">{seg.subtitle}</p>
                  </div>
                </div>
              </div>
              <p className="text-gray-500 leading-relaxed text-sm md:text-base px-2">
                {seg.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const Home = () => (
  <>
    <Hero />
    <Education />
    <About />
    <Notices />
    <Structure />
    <Testimonials />
    <WorkWithUs />
  </>
);

export default function App() {
  return (
    <Router>
      <div className="min-h-screen font-sans bg-white">
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/portal" element={<Portal />} />
          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>
        
        <Footer />
        
        {/* Floating WhatsApp */}
        <div className="fixed bottom-8 right-8 z-50 flex flex-col items-end gap-2">
          <a 
            href="https://wa.me/5575992490016" 
            target="_blank" 
            rel="noopener noreferrer"
            className="w-16 h-16 bg-green-500 text-white rounded-full flex items-center justify-center shadow-2xl hover:scale-110 transition-all"
          >
            <Phone size={32} />
          </a>
        </div>
      </div>
    </Router>
  );
}
