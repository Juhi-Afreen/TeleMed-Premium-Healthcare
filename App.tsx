
import React, { useState, useEffect, useMemo } from 'react';
import { Screen, Doctor, Conversation, MedicalReport, Notification } from './types';
import { MOCK_DOCTORS, MOCK_CONVERSATIONS, MOCK_NOTIFICATIONS, MOCK_REPORTS, MOCK_MESSAGES } from './constants';
import { getHealthAssistantResponse } from './services/geminiService';

// --- Mobile Frame Wrapper Component ---

const MobileFrameWrapper = ({ children }: { children: React.ReactNode }) => (
  <div className="min-h-screen w-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 flex items-center justify-center">
    <div className="relative shadow-[0_0_200px_rgba(19,127,236,0.06)]" style={{ width: '390px', height: '844px' }}>
      {/* iPhone Frame Outer Border */}
      <div className="absolute inset-0 bg-black rounded-[50px]" style={{
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.07)'
      }}>
        {/* Frame Border - creates the metallic bezel */}
        <div className="absolute inset-0 rounded-[50px] border-8 border-slate-800 pointer-events-none" />
        
        {/* Screen Content Container - Properly clipped */}
        <div className="absolute inset-0 rounded-[45px] overflow-hidden" style={{
          top: '12px',
          left: '8px',
          right: '8px',
          bottom: '12px',
          background: '#000'
        }}>
          {/* Notch */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-7 bg-black rounded-b-3xl z-50" />
          
          {/* App Content - Full container for all content including navigation */}
          <div className="w-full h-full overflow-y-auto bg-white dark:bg-slate-900" style={{ scrollBehavior: 'smooth' }}>
            {children}
          </div>
        </div>

        {/* Glossy Shine Effect */}
        <div className="absolute inset-0 rounded-[50px] bg-gradient-to-br from-white/5 via-transparent to-transparent pointer-events-none" />
      </div>

      {/* Camera Notch Details */}
      <div className="absolute top-2 left-1/2 -translate-x-1/2 w-32 h-6 bg-black rounded-b-2xl z-40 border-x-2 border-b-2 border-slate-800" />
      
      {/* Speaker Grille */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-1 bg-black rounded-full z-30" />
    </div>
  </div>
);

// --- Global Layout Components ---

const BottomNav = ({ active, onNav }: { active: string, onNav: (s: Screen) => void }) => (
  <nav className="h-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg border-t border-slate-200 dark:border-slate-800 flex justify-around items-center px-4 absolute bottom-0 w-full z-40">
    <button onClick={() => onNav(Screen.Home)} className={`flex flex-col items-center gap-1 flex-1 transition-colors ${active === 'home' ? 'text-primary' : 'text-slate-400'}`}>
      <span className="material-icons-round text-2xl">home</span>
      <span className="text-[10px] font-bold">Home</span>
    </button>
    <button onClick={() => onNav(Screen.DoctorList)} className={`flex flex-col items-center gap-1 flex-1 transition-colors ${active === 'visits' ? 'text-primary' : 'text-slate-400'}`}>
      <span className="material-icons-round text-2xl">calendar_today</span>
      <span className="text-[10px] font-medium">Visits</span>
    </button>
    <button onClick={() => onNav(Screen.ChatList)} className={`flex flex-col items-center gap-1 flex-1 transition-colors ${active === 'chat' ? 'text-primary' : 'text-slate-400'}`}>
      <div className="relative">
        <span className="material-icons-round text-2xl">chat_bubble_outline</span>
        <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-slate-900"></span>
      </div>
      <span className="text-[10px] font-medium">Chat</span>
    </button>
    <button onClick={() => onNav(Screen.Profile)} className={`flex flex-col items-center gap-1 flex-1 transition-colors ${active === 'profile' ? 'text-primary' : 'text-slate-400'}`}>
      <span className="material-icons-round text-2xl">person_outline</span>
      <span className="text-[10px] font-medium">Profile</span>
    </button>
  </nav>
);

const SideMenu = ({ isOpen, onClose, onNav }: { isOpen: boolean, onClose: () => void, onNav: (s: Screen) => void }) => {
  if (!isOpen) return null;
  return (
    <div className="absolute inset-0 z-[100] animate-fade-in">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose}></div>
      <div className="absolute top-0 left-0 h-full w-72 bg-white dark:bg-slate-800 shadow-2xl animate-slide-right p-6 flex flex-col rounded-r-[2rem]">
        <div className="flex justify-between items-center mb-10">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary"><span className="material-icons-round">medical_services</span></div>
             <span className="font-extrabold text-xl">TeleMed.</span>
          </div>
          <button onClick={onClose} className="p-2 bg-slate-100 rounded-full"><span className="material-icons-round text-sm">close</span></button>
        </div>
        <div className="space-y-2 flex-1">
          {[
            { icon: 'home', label: 'Home', s: Screen.Home },
            { icon: 'notifications', label: 'Notifications', s: Screen.Notifications },
            { icon: 'description', label: 'Medical Reports', s: Screen.ReportsList },
            { icon: 'person', label: 'My Profile', s: Screen.Profile },
            { icon: 'calendar_month', label: 'Appointments', s: Screen.DoctorList },
            { icon: 'settings', label: 'Settings', s: Screen.Profile },
          ].map(item => (
            <button key={item.label} onClick={() => { 
                onNav(item.s);
                onClose(); 
              }} className="w-full flex items-center gap-4 p-4 rounded-2xl hover:bg-primary/5 text-slate-600 dark:text-slate-300 font-bold text-sm transition-colors text-left">
              <span className="material-icons-round text-primary/70">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </div>
        <button onClick={() => { onNav(Screen.Login); onClose(); }} className="mt-auto p-4 flex items-center gap-4 text-red-500 font-bold text-sm">
          <span className="material-icons-round">logout</span> Logout
        </button>
      </div>
    </div>
  );
};

// --- Screen Components ---

const SplashView = ({ onComplete }: { onComplete: () => void }) => {
  useEffect(() => {
    const timer = setTimeout(onComplete, 2000);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="h-full w-full flex flex-col items-center justify-center bg-white dark:bg-background-dark animate-fade-in">
      <div className="w-24 h-24 bg-primary/10 rounded-3xl flex items-center justify-center mb-6">
        <span className="material-icons-round text-5xl text-primary">medical_services</span>
      </div>
      <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">TeleMed<span className="text-primary">.</span></h1>
      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-2">Premium Healthcare</p>
      <div className="mt-16 w-8 h-8 border-2 border-primary/20 border-t-primary rounded-full animate-spin"></div>
    </div>
  );
};

const App: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<Screen>(Screen.Splash);
  const [navStack, setNavStack] = useState<Screen[]>([Screen.Splash]);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [selectedReport, setSelectedReport] = useState<MedicalReport | null>(null);
  const [activeChat, setActiveChat] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<{ text: string, isMe: boolean }[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  
  // Conversations state (mutable)
  const [conversations, setConversations] = useState<Conversation[]>(MOCK_CONVERSATIONS);

  // Search state
  const [searchQuery, setSearchQuery] = useState('');

  const navigate = (s: Screen) => {
    setNavStack(prev => [...prev, s]);
    setCurrentScreen(s);
    setSearchQuery(''); // Reset search when navigating
  };

  const goBack = () => {
    if (navStack.length > 1) {
      const newStack = [...navStack];
      newStack.pop();
      setNavStack(newStack);
      setCurrentScreen(newStack[newStack.length - 1]);
      setSearchQuery('');
    }
  };

  const filteredDoctors = useMemo(() => {
    if (!searchQuery.trim()) return MOCK_DOCTORS;
    const query = searchQuery.toLowerCase();
    return MOCK_DOCTORS.filter(doc => 
      doc.name.toLowerCase().includes(query) || 
      doc.specialty.toLowerCase().includes(query) ||
      doc.hospital.toLowerCase().includes(query)
    );
  }, [searchQuery]);

  const sendMessage = async (text: string) => {
    if (!text.trim()) return;
    const newMsg = { text, isMe: true };
    setMessages(prev => [...prev, newMsg]);

    if (activeChat?.doctor.name === 'Health AI Assistant') {
      setIsTyping(true);
      const aiReply = await getHealthAssistantResponse(text);
      setIsTyping(false);
      setMessages(prev => [...prev, { text: aiReply, isMe: false }]);
    }
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case Screen.Splash:
        return <SplashView onComplete={() => navigate(Screen.Login)} />;

      case Screen.Login:
        return (
          <div className="h-full bg-white dark:bg-slate-900 p-8 flex flex-col animate-fade-in">
            <div className="mt-20 mb-12">
              <h2 className="text-3xl font-bold mb-2">Hello Again!</h2>
              <p className="text-slate-500">Welcome back, you've been missed.</p>
            </div>
            <div className="space-y-4 flex-1">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase px-1">Email or Phone</label>
                <input className="w-full p-4 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl focus:ring-2 focus:ring-primary outline-none" placeholder="john.doe@example.com" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase px-1">Password</label>
                <input className="w-full p-4 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl focus:ring-2 focus:ring-primary outline-none" type="password" placeholder="••••••••" />
              </div>
              <div className="flex justify-between items-center text-xs py-2">
                <button onClick={() => navigate(Screen.Verification)} className="text-primary font-bold">Login with OTP</button>
                <button onClick={() => navigate(Screen.ForgotPassword)} className="text-slate-400 font-medium">Forgot Password?</button>
              </div>
              <button onClick={() => navigate(Screen.Home)} className="w-full bg-primary text-white font-bold py-4 rounded-2xl shadow-lg shadow-primary/30 active:scale-95 transition-all">Sign In</button>
            </div>
            <div className="pb-8 text-center">
              <p className="text-sm text-slate-400">Not a member? <span onClick={() => navigate(Screen.Register)} className="text-primary font-bold cursor-pointer">Register now</span></p>
            </div>
          </div>
        );

      case Screen.Register:
        return (
          <div className="h-full bg-white dark:bg-slate-900 p-8 flex flex-col animate-slide-up">
            <div className="mt-12 mb-10">
              <h2 className="text-3xl font-bold mb-2">Create Account</h2>
              <p className="text-slate-500">Join our medical community today.</p>
            </div>
            <div className="space-y-4 flex-1 overflow-y-auto no-scrollbar pb-8">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase px-1">Full Name</label>
                <input className="w-full p-4 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl outline-none" placeholder="Alex Martinez" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase px-1">Email</label>
                <input className="w-full p-4 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl outline-none" placeholder="alex@example.com" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase px-1">Phone Number</label>
                <input className="w-full p-4 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl outline-none" placeholder="+1 234 567 890" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase px-1">Password</label>
                <input className="w-full p-4 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl outline-none" type="password" placeholder="••••••••" />
              </div>
              <div className="pt-4">
                <button onClick={() => navigate(Screen.Home)} className="w-full bg-primary text-white font-bold py-4 rounded-2xl shadow-lg shadow-primary/30">Create Account</button>
              </div>
            </div>
            <div className="pb-8 text-center pt-4 border-t border-slate-50">
              <p className="text-sm text-slate-400">Already have an account? <span onClick={() => navigate(Screen.Login)} className="text-primary font-bold cursor-pointer">Sign In</span></p>
            </div>
          </div>
        );

      case Screen.Verification:
        return (
          <div className="h-full bg-white dark:bg-slate-900 p-8 flex flex-col animate-fade-in">
            <button onClick={() => goBack()} className="p-2.5 bg-slate-50 dark:bg-slate-800 rounded-2xl w-fit active:scale-90 transition-all mb-10"><span className="material-icons-round text-slate-600 dark:text-slate-300">arrow_back</span></button>
            <div className="flex-1 flex flex-col">
              <div className="w-20 h-20 bg-primary/10 rounded-[2rem] flex items-center justify-center text-primary mb-8 mx-auto">
                <span className="material-icons-round text-4xl">phonelink_lock</span>
              </div>
              <h2 className="text-3xl font-bold mb-2 text-center">Enter OTP</h2>
              <p className="text-slate-500 text-center mb-10">We've sent a 6-digit code to <span className="font-bold text-slate-700 dark:text-slate-300">+1 234 567 890</span></p>
              <div className="flex gap-3 justify-center mb-10">
                {[0, 1, 2, 3, 4, 5].map(i => (
                  <input key={i} maxLength={1} className="w-12 h-14 bg-slate-50 dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 rounded-2xl text-center text-xl font-extrabold outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all" inputMode="numeric" />
                ))}
              </div>
              <button onClick={() => navigate(Screen.Home)} className="w-full bg-primary text-white font-bold py-4 rounded-2xl shadow-lg shadow-primary/30 active:scale-95 transition-all mb-6">Verify & Sign In</button>
              <div className="text-center">
                <p className="text-sm text-slate-400">Didn't receive code? <span className="text-primary font-bold cursor-pointer">Resend in <span className="font-mono">30s</span></span></p>
              </div>
            </div>
            <div className="pb-8 text-center">
              <p className="text-sm text-slate-400">Back to <span onClick={() => navigate(Screen.Login)} className="text-primary font-bold cursor-pointer">Password Login</span></p>
            </div>
          </div>
        );

      case Screen.ForgotPassword:
        return (
          <div className="h-full bg-white dark:bg-slate-900 p-8 flex flex-col animate-fade-in">
            <button onClick={() => goBack()} className="p-2.5 bg-slate-50 dark:bg-slate-800 rounded-2xl w-fit active:scale-90 transition-all mb-10"><span className="material-icons-round text-slate-600 dark:text-slate-300">arrow_back</span></button>
            <div className="flex-1 flex flex-col">
              <div className="w-20 h-20 bg-red-50 dark:bg-red-900/10 rounded-[2rem] flex items-center justify-center text-red-500 mb-8 mx-auto">
                <span className="material-icons-round text-4xl">lock_reset</span>
              </div>
              <h2 className="text-3xl font-bold mb-2 text-center">Forgot Password</h2>
              <p className="text-slate-500 text-center mb-10">Enter your email address and we'll send you a link to reset your password.</p>
              <div className="space-y-1 mb-8">
                <label className="text-xs font-bold text-slate-400 uppercase px-1">Email Address</label>
                <input className="w-full p-4 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl focus:ring-2 focus:ring-primary outline-none" placeholder="john.doe@example.com" />
              </div>
              <button onClick={() => navigate(Screen.Verification)} className="w-full bg-primary text-white font-bold py-4 rounded-2xl shadow-lg shadow-primary/30 active:scale-95 transition-all">Send Reset Link</button>
            </div>
            <div className="pb-8 text-center">
              <p className="text-sm text-slate-400">Remember your password? <span onClick={() => navigate(Screen.Login)} className="text-primary font-bold cursor-pointer">Sign In</span></p>
            </div>
          </div>
        );

      case Screen.Home:
        return (
          <div className="h-full bg-background-light dark:bg-slate-900 flex flex-col relative overflow-hidden animate-fade-in">
            <header className="pt-12 px-6 pb-4 bg-white dark:bg-slate-800 rounded-b-[2.5rem] shadow-sm sticky top-0 z-20">
              <div className="flex justify-between items-center mb-6">
                <button onClick={() => setIsMenuOpen(true)} className="p-2.5 bg-slate-50 dark:bg-slate-700 rounded-2xl transition-colors active:bg-slate-100"><span className="material-icons-round text-slate-700 dark:text-slate-200">menu</span></button>
                <div className="text-center">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Dashboard</p>
                  <h1 className="text-lg font-bold">Hello, Alex! 👋</h1>
                </div>
                <button onClick={() => navigate(Screen.Notifications)} className="relative p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-700 hover:bg-slate-100 transition-colors">
                  <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-slate-800"></span>
                  <span className="material-icons-round text-slate-600 dark:text-slate-300">notifications</span>
                </button>
              </div>
              <div className="relative mb-2">
                <span className="material-icons-round absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">search</span>
                <input 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-6 py-4 bg-slate-100 dark:bg-slate-700 border-none rounded-3xl focus:ring-2 focus:ring-primary transition-all outline-none text-sm" placeholder="Search specialist, clinic..." 
                />
              </div>
            </header>
            <main className="flex-1 overflow-y-auto pb-24 px-6 space-y-8 pt-6 no-scrollbar">
              {/* Only show sections if not searching or if search is empty */}
              {!searchQuery && (
                <section className="animate-fade-in">
                  <div className="flex justify-between items-center mb-5">
                    <h2 className="text-[11px] font-extrabold uppercase tracking-[0.15em] text-slate-400">Quick Services</h2>
                  </div>
                  <div className="grid grid-cols-4 gap-4">
                     {[
                       { icon: 'medical_services', label: 'Doctor', color: 'bg-blue-50 text-blue-500', s: Screen.DoctorList },
                       { icon: 'description', label: 'Reports', color: 'bg-orange-50 text-orange-500', s: Screen.ReportsList },
                       { icon: 'medication', label: 'Pharmacy', color: 'bg-teal-50 text-teal-500', s: Screen.Pharmacy },
                       { icon: 'local_hospital', label: 'Labs', color: 'bg-purple-50 text-purple-500', s: Screen.Labs }
                     ].map((action, i) => (
                       <div key={i} onClick={() => navigate(action.s)} className="flex flex-col items-center gap-2 cursor-pointer group">
                          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all group-active:scale-90 group-hover:shadow-md ${action.color}`}>
                             <span className="material-icons-round text-2xl">{action.icon}</span>
                          </div>
                          <span className="text-[10px] font-bold text-slate-500 tracking-tight">{action.label}</span>
                       </div>
                     ))}
                  </div>
                </section>
              )}

              <section className="animate-fade-in">
                <div className="flex justify-between items-center mb-5">
                  <h2 className="text-[11px] font-extrabold uppercase tracking-[0.15em] text-slate-400">
                    {searchQuery ? 'Search Results' : 'Top Specialists'}
                  </h2>
                  {!searchQuery && <button onClick={() => navigate(Screen.DoctorList)} className="text-primary text-[11px] font-bold uppercase tracking-wider">View All</button>}
                </div>
                <div className="space-y-3">
                  {filteredDoctors.length > 0 ? (
                    (searchQuery ? filteredDoctors : filteredDoctors.slice(0, 3)).map((doc) => (
                      <div key={doc.id} onClick={() => { setSelectedDoctor(doc); navigate(Screen.DoctorDetails); }} className="bg-white dark:bg-slate-800 p-3 rounded-[1.5rem] border border-slate-100 dark:border-slate-700/50 flex items-center gap-4 transition-all active:scale-[0.98] cursor-pointer shadow-sm hover:shadow-md group">
                        <div className="relative shrink-0">
                          <img className="w-14 h-14 rounded-2xl object-cover shadow-sm grayscale-[0.2] group-hover:grayscale-0 transition-all" src={doc.image} alt="" />
                          {doc.online && <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-green-500 border-[3px] border-white dark:border-slate-800 rounded-full"></span>}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-[14px] text-slate-900 dark:text-white truncate tracking-tight">{doc.name}</h3>
                          <p className="text-[10px] text-slate-400 font-bold uppercase truncate tracking-wide mt-0.5">{doc.specialty}</p>
                          <div className="flex items-center gap-2 mt-1.5">
                            <div className="flex items-center gap-0.5 text-[10px] font-bold text-yellow-500"><span className="material-icons-round text-[12px]">star</span>{doc.rating}</div>
                            <div className="w-1 h-1 bg-slate-200 dark:bg-slate-700 rounded-full"></div>
                            <div className="text-[10px] font-bold text-slate-400">{doc.experience}y Exp</div>
                          </div>
                        </div>
                        <div className="bg-slate-50 dark:bg-slate-700/50 p-2 rounded-xl text-primary transition-colors group-hover:bg-primary/10">
                          <span className="material-icons-round text-lg">chevron_right</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="py-10 text-center flex flex-col items-center">
                      <span className="material-icons-round text-slate-200 text-5xl mb-3">search_off</span>
                      <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">No specialist found</p>
                    </div>
                  )}
                </div>
              </section>

              {!searchQuery && (
                <section className="bg-slate-900 dark:bg-slate-800 rounded-[2.5rem] p-7 text-white relative overflow-hidden shadow-xl mb-6 animate-fade-in">
                   <div className="relative z-10 pr-20">
                      <h3 className="text-lg font-bold mb-2">Need a checkup?</h3>
                      <p className="text-slate-400 text-[11px] mb-5 leading-relaxed font-medium">Talk to our AI Health Assistant for instant symptom checks.</p>
                      <button onClick={() => { 
                        setActiveChat({ doctor: { name: 'Health Assistant', image: '' } } as any); 
                        setMessages([{ text: "How can I help you today?", isMe: false }]);
                        navigate(Screen.ChatRoom); 
                      }} className="bg-primary px-6 py-3 rounded-2xl text-[10px] font-extrabold uppercase tracking-widest shadow-lg shadow-primary/30 hover:bg-primary-hover transition-all active:scale-95">Open Chat</button>
                   </div>
                   <div className="absolute -top-6 -right-6 w-32 h-32 bg-primary/20 rounded-full blur-3xl"></div>
                   <span className="material-icons-round absolute top-1/2 -translate-y-1/2 right-6 text-7xl text-white/5 pointer-events-none">auto_awesome</span>
                </section>
              )}

              {!searchQuery && (
                <section className="animate-fade-in">
                  <div className="flex justify-between items-center mb-5">
                    <h2 className="text-[11px] font-extrabold uppercase tracking-[0.15em] text-slate-400">Health Tips</h2>
                    <button className="text-primary text-[11px] font-bold uppercase tracking-wider">View All</button>
                  </div>
                  <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2 w-full" style={{ scrollSnapType: 'x mandatory' }}>
                    {[
                      { title: 'Boost Your Immunity Naturally', desc: 'Simple daily habits to strengthen your immune system year-round.', tag: 'Wellness', color: 'bg-emerald-500' },
                      { title: '5 Superfoods for Heart Health', desc: 'Incorporate these nutrient-rich foods into your daily diet.', tag: 'Nutrition', color: 'bg-orange-500' },
                      { title: 'Morning Stretches for Better Posture', desc: 'A 5-minute routine to relieve back pain and improve alignment.', tag: 'Fitness', color: 'bg-blue-500' },
                      { title: 'Understanding Your Sleep Cycles', desc: 'How quality sleep impacts your overall health and recovery.', tag: 'Lifestyle', color: 'bg-purple-500' },
                      { title: 'Managing Stress with Mindfulness', desc: 'Proven techniques to reduce anxiety and improve mental clarity.', tag: 'Mental Health', color: 'bg-pink-500' },
                    ].map((tip, i) => (
                      <div key={i} className="min-w-[240px] w-[240px] bg-white dark:bg-slate-800 rounded-[2rem] border border-slate-100 dark:border-slate-700/50 shadow-sm overflow-hidden shrink-0 group cursor-pointer hover:shadow-md transition-all" style={{ scrollSnapAlign: 'start' }}>
                        <div className="flex">
                          <div className={`${tip.color} w-2 shrink-0`}></div>
                          <div className="p-5">
                            <span className={`inline-block ${tip.color} text-white text-[8px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-lg mb-3`}>{tip.tag}</span>
                            <h4 className="font-bold text-sm text-slate-900 dark:text-white leading-tight mb-2">{tip.title}</h4>
                            <p className="text-[11px] text-slate-400 font-medium leading-relaxed">{tip.desc}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </main>
            <BottomNav active="home" onNav={navigate} />
            <SideMenu isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} onNav={navigate} />
          </div>
        );

      case Screen.Pharmacy:
        return (
          <div className="h-full bg-background-light dark:bg-slate-900 flex flex-col animate-fade-in">
            <header className="pt-16 pb-6 px-6 bg-white dark:bg-slate-800 rounded-b-[2rem] shadow-sm">
              <div className="flex items-center gap-4 mb-8">
                <button onClick={() => goBack()} className="p-2 bg-slate-50 rounded-xl"><span className="material-icons-round">arrow_back</span></button>
                <h1 className="text-2xl font-bold">Pharmacy</h1>
              </div>
              <div className="relative">
                <span className="material-icons-round absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">search</span>
                <input className="w-full pl-12 pr-6 py-4 bg-slate-50 dark:bg-slate-700 border-none rounded-3xl outline-none focus:ring-2 focus:ring-primary text-sm shadow-inner" placeholder="Search medicines, vitamins..." />
              </div>
            </header>
            <main className="flex-1 overflow-y-auto px-6 space-y-8 no-scrollbar pb-24 pt-6">
              <section>
                <h3 className="text-[11px] font-extrabold uppercase tracking-widest text-slate-400 mb-4 px-1">Categories</h3>
                <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
                  {['Popular', 'Vitamins', 'Pain Relief', 'Antibiotics'].map((cat, i) => (
                    <button key={i} className={`px-6 py-3 rounded-2xl text-[11px] font-extrabold uppercase tracking-widest transition-all ${i === 0 ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'bg-white dark:bg-slate-800 text-slate-400 shadow-sm'}`}>{cat}</button>
                  ))}
                </div>
              </section>
              <section className="space-y-4">
                <h3 className="text-[11px] font-extrabold uppercase tracking-widest text-slate-400 mb-4 px-1">Featured Products</h3>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { name: 'Multivitamins', price: '12.99', img: 'https://picsum.photos/seed/med1/200/200' },
                    { name: 'Pain Relief Spray', price: '8.50', img: 'https://picsum.photos/seed/med2/200/200' },
                    { name: 'Energy Supplement', price: '24.00', img: 'https://picsum.photos/seed/med3/200/200' },
                    { name: 'Vitamin C 1000mg', price: '15.20', img: 'https://picsum.photos/seed/med4/200/200' },
                  ].map((med, i) => (
                    <div key={i} className="bg-white dark:bg-slate-800 p-4 rounded-[2rem] shadow-sm border border-slate-100 dark:border-slate-700/50 flex flex-col gap-3 group">
                      <img src={med.img} className="w-full aspect-square rounded-2xl object-cover mb-1 group-hover:scale-105 transition-transform" />
                      <div>
                        <h4 className="font-bold text-sm truncate">{med.name}</h4>
                        <p className="text-primary font-extrabold text-xs mt-0.5">${med.price}</p>
                      </div>
                      <button className="w-full py-2.5 bg-slate-50 dark:bg-slate-700/50 rounded-xl text-[10px] font-extrabold uppercase tracking-widest text-slate-500 hover:bg-primary/10 hover:text-primary transition-all">Add</button>
                    </div>
                  ))}
                </div>
              </section>
            </main>
            <BottomNav active="home" onNav={navigate} />
          </div>
        );

      case Screen.Labs:
        return (
          <div className="h-full bg-background-light dark:bg-slate-900 flex flex-col animate-fade-in">
            <header className="pt-16 pb-6 px-6 bg-white dark:bg-slate-800 rounded-b-[2rem] shadow-sm">
              <div className="flex items-center gap-4 mb-8">
                <button onClick={() => goBack()} className="p-2 bg-slate-50 rounded-xl"><span className="material-icons-round">arrow_back</span></button>
                <h1 className="text-2xl font-bold">Laboratories</h1>
              </div>
              <div className="relative">
                <span className="material-icons-round absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">search</span>
                <input className="w-full pl-12 pr-6 py-4 bg-slate-50 dark:bg-slate-700 border-none rounded-3xl outline-none focus:ring-2 focus:ring-primary text-sm shadow-inner" placeholder="Find tests or centers..." />
              </div>
            </header>
            <main className="flex-1 overflow-y-auto px-6 space-y-6 no-scrollbar pb-24 pt-6">
              <section>
                <h3 className="text-[11px] font-extrabold uppercase tracking-widest text-slate-400 mb-4 px-1">Common Tests</h3>
                <div className="space-y-3">
                  {[
                    { name: 'Complete Blood Count (CBC)', price: '35', time: '24h Result' },
                    { name: 'Lipid Profile', price: '28', time: '12h Result' },
                    { name: 'Vitamin D Test', price: '45', time: '48h Result' },
                  ].map((test, i) => (
                    <div key={i} className="p-4 bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700/50 flex items-center justify-between shadow-sm group hover:shadow-md transition-all">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-purple-50 text-purple-500 rounded-2xl flex items-center justify-center group-hover:bg-purple-500 group-hover:text-white transition-all"><span className="material-icons-round">science</span></div>
                        <div>
                          <h4 className="font-bold text-sm tracking-tight">{test.name}</h4>
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{test.time}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-extrabold text-sm text-primary mb-1">${test.price}</p>
                        <button className="text-[9px] font-extrabold uppercase tracking-widest bg-slate-50 dark:bg-slate-700/50 px-3 py-1.5 rounded-lg text-slate-400 group-hover:bg-primary/10 group-hover:text-primary transition-all">Book</button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
              <section>
                <h3 className="text-[11px] font-extrabold uppercase tracking-widest text-slate-400 mb-4 px-1">Nearby Centers</h3>
                <div className="space-y-4">
                  {[
                    { name: 'City Central Labs', address: '124 Wall St, NY', distance: '1.2 km', rating: '4.8' },
                    { name: 'MediCare Diagnostics', address: '56 Broadway, NY', distance: '2.5 km', rating: '4.5' },
                  ].map((lab, i) => (
                    <div key={i} className="p-5 bg-white dark:bg-slate-800 rounded-[2rem] border border-slate-100 dark:border-slate-700/50 shadow-sm">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-bold text-sm tracking-tight">{lab.name}</h4>
                        <div className="flex items-center gap-1 text-[10px] font-bold text-yellow-500"><span className="material-icons-round text-xs">star</span>{lab.rating}</div>
                      </div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-4">{lab.address} • {lab.distance}</p>
                      <button className="w-full py-3 bg-primary text-white text-[10px] font-extrabold uppercase tracking-[0.15em] rounded-2xl shadow-lg shadow-primary/20 active:scale-95 transition-all">View Availability</button>
                    </div>
                  ))}
                </div>
              </section>
            </main>
            <BottomNav active="home" onNav={navigate} />
          </div>
        );

      case Screen.ReportsList:
        return (
          <div className="h-full bg-white dark:bg-slate-900 flex flex-col animate-fade-in">
             <header className="pt-16 pb-4 px-6 flex items-center gap-4">
                <button onClick={() => goBack()} className="p-2 bg-slate-50 rounded-xl"><span className="material-icons-round">arrow_back</span></button>
                <h1 className="text-2xl font-bold">Health Reports</h1>
            </header>
            <main className="flex-1 overflow-y-auto px-6 space-y-4 no-scrollbar pb-24 pt-4">
               {MOCK_REPORTS.map(report => (
                 <div key={report.id} onClick={() => { setSelectedReport(report); navigate(Screen.ReportDetail); }} className="p-4 bg-slate-50 dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700 flex items-center justify-between cursor-pointer active:scale-95 transition-all shadow-sm group">
                    <div className="flex items-center gap-4">
                       <div className="w-12 h-12 bg-white dark:bg-slate-700 rounded-2xl flex items-center justify-center text-primary shadow-sm group-hover:bg-primary/5 transition-colors"><span className="material-icons-round">description</span></div>
                       <div>
                          <h3 className="font-bold text-sm">{report.title}</h3>
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{report.date} • {report.type}</p>
                       </div>
                    </div>
                    <span className="material-icons-round text-slate-300">chevron_right</span>
                 </div>
               ))}
            </main>
            <BottomNav active="home" onNav={navigate} />
          </div>
        );

      case Screen.Notifications:
        return (
          <div className="h-full bg-white dark:bg-slate-900 flex flex-col animate-fade-in">
             <header className="pt-16 pb-4 px-6 flex justify-between items-center sticky top-0 bg-white dark:bg-slate-900 z-10">
              <div className="flex items-center gap-4">
                <button onClick={() => goBack()} className="p-2 bg-slate-50 rounded-xl"><span className="material-icons-round">arrow_back</span></button>
                <h1 className="text-2xl font-bold">Alerts</h1>
              </div>
              <button className="text-primary text-[11px] font-bold uppercase tracking-widest">Mark all read</button>
            </header>
            <main className="flex-1 overflow-y-auto px-6 space-y-8 no-scrollbar pb-24 pt-4">
              <div>
                <h2 className="text-[11px] uppercase font-extrabold text-slate-400 mb-5 tracking-[0.15em] px-1">Medical Alerts</h2>
                <div className="space-y-4">
                  {MOCK_NOTIFICATIONS.map(notif => (
                    <div key={notif.id} onClick={() => {
                        if (notif.type === 'lab') { navigate(Screen.ReportsList); }
                    }} className={`p-4 rounded-[2rem] flex gap-4 relative transition-all active:scale-[0.98] cursor-pointer ${notif.isRead ? 'bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700/50' : 'bg-primary/5 dark:bg-primary/10 border border-primary/10'}`}>
                      {!notif.isRead && <span className="absolute top-5 right-5 w-2 h-2 bg-primary rounded-full ring-4 ring-primary/20"></span>}
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${notif.type === 'prescription' ? 'bg-red-50 text-red-500' : notif.type === 'lab' ? 'bg-blue-50 text-blue-500' : 'bg-green-50 text-green-500'}`}>
                        <span className="material-icons-round">{notif.type === 'prescription' ? 'medication' : notif.type === 'lab' ? 'science' : 'assignment'}</span>
                      </div>
                      <div className="flex-1 pr-2">
                        <div className="flex justify-between items-center mb-1"><h3 className="font-bold text-sm text-slate-900 dark:text-white">{notif.title}</h3><span className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">{notif.time}</span></div>
                        <p className="text-xs text-slate-500 leading-relaxed font-medium">{notif.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                 <h2 className="text-[11px] uppercase font-extrabold text-slate-400 mb-5 tracking-[0.15em] px-1">Reminders</h2>
                 <div className="bg-white dark:bg-slate-800 p-6 rounded-[2.5rem] flex gap-5 border border-slate-100 dark:border-slate-700/50 shadow-sm relative overflow-hidden group">
                    <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0 shadow-sm transition-transform group-hover:scale-110"><span className="material-icons-round text-2xl">videocam</span></div>
                    <div className="flex-1">
                      <div className="flex justify-between items-center mb-1"><h3 className="font-bold text-sm text-slate-900 dark:text-white">Upcoming Consultation</h3><span className="text-[10px] text-slate-400 font-bold uppercase">2h ago</span></div>
                      <p className="text-xs text-slate-500 leading-relaxed font-medium">Your session with Dr. Sarah Johnson is scheduled for tomorrow at 10:00 AM.</p>
                      <div className="mt-5 flex gap-3">
                        <button className="flex-1 text-[10px] font-extrabold bg-primary text-white py-3 rounded-2xl shadow-lg shadow-primary/20 uppercase tracking-widest active:scale-95 transition-all">Confirm</button>
                        <button className="flex-1 text-[10px] font-extrabold bg-slate-50 dark:bg-slate-700/50 py-3 rounded-2xl text-slate-500 dark:text-slate-300 uppercase tracking-widest active:scale-95 transition-all">Reschedule</button>
                      </div>
                    </div>
                 </div>
              </div>
            </main>
            <BottomNav active="chat" onNav={navigate} />
          </div>
        );

      case Screen.ReportDetail:
        if (!selectedReport) return null;
        return (
          <div className="h-full bg-white dark:bg-slate-900 flex flex-col animate-slide-right">
             <header className="pt-16 pb-4 px-6 flex items-center justify-between">
                <button onClick={() => goBack()} className="p-2 bg-slate-50 rounded-xl"><span className="material-icons-round">arrow_back</span></button>
                <h2 className="font-bold">Medical Report</h2>
                <button className="text-primary p-2.5 bg-primary/5 rounded-2xl transition-colors active:bg-primary/10"><span className="material-icons-round">share</span></button>
            </header>
            <main className="p-6 flex-1 space-y-8 overflow-y-auto no-scrollbar">
               <div className="bg-slate-50 dark:bg-slate-800 p-10 rounded-[2.5rem] border-2 border-dashed border-slate-200 dark:border-slate-700 flex flex-col items-center text-center">
                  <div className="w-16 h-16 bg-red-50 text-red-500 rounded-[1.25rem] flex items-center justify-center mb-5 shadow-sm ring-8 ring-red-50/50"><span className="material-icons-round text-3xl">picture_as_pdf</span></div>
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-1">{selectedReport.title}</h3>
                  <p className="text-[11px] text-slate-400 font-bold uppercase tracking-widest mb-8">{selectedReport.type}</p>
                  <button className="bg-primary text-white text-[11px] font-extrabold px-10 py-4 rounded-[1.5rem] shadow-xl shadow-primary/30 uppercase tracking-[0.2em] active:scale-95 transition-all">Download PDF</button>
               </div>
               <div className="space-y-4">
                  <h4 className="font-bold flex items-center gap-2 text-slate-900 dark:text-white"><span className="material-icons-round text-primary text-lg">notes</span> Doctor's Summary</h4>
                  <div className="bg-blue-50/50 dark:bg-blue-900/10 p-6 rounded-[2rem] text-sm leading-relaxed text-slate-700 dark:text-slate-300 italic border-l-4 border-primary shadow-sm">
                    "{selectedReport.notes}"
                  </div>
               </div>
               <div className="pt-4 space-y-4">
                  <div className="flex justify-between items-center py-4 border-b border-slate-50 dark:border-slate-800"><span className="text-xs text-slate-400 font-extrabold uppercase tracking-widest">Issue Date</span><span className="text-sm font-bold text-slate-900 dark:text-white">{selectedReport.date}</span></div>
                  <div className="flex justify-between items-center py-4 border-b border-slate-50 dark:border-slate-800"><span className="text-xs text-slate-400 font-extrabold uppercase tracking-widest">Specialist</span><span className="text-sm font-bold text-slate-900 dark:text-white">{selectedReport.doctorName}</span></div>
               </div>
             </main>
             <BottomNav active="home" onNav={navigate} />
           </div>
         );

       case Screen.DoctorList:
        return (
          <div className="h-full bg-background-light dark:bg-slate-900 flex flex-col animate-fade-in">
            <header className="px-6 pt-12 pb-4 bg-white dark:bg-slate-800 sticky top-0 z-20 shadow-sm rounded-b-[2.5rem]">
              <div className="flex items-center gap-4 mb-6">
                 <button onClick={() => goBack()} className="p-2 bg-slate-50 rounded-xl"><span className="material-icons-round">arrow_back</span></button>
                 <h1 className="text-xl font-bold">Find Specialists</h1>
              </div>
              <div className="flex gap-3 mb-2">
                <div className="relative flex-1">
                  <span className="material-icons-round absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">search</span>
                  <input 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-slate-100 dark:bg-slate-700 border-none rounded-[1.5rem] outline-none focus:ring-2 focus:ring-primary text-sm shadow-inner" placeholder="Search specialized help..." 
                  />
                </div>
                <button className="bg-primary text-white p-4 rounded-2xl shadow-lg shadow-primary/20 transition-all active:scale-95"><span className="material-icons-round">tune</span></button>
              </div>
            </header>
            <main className="flex-1 overflow-y-auto px-6 pb-24 no-scrollbar pt-6">
              <div className="space-y-4">
                {filteredDoctors.length > 0 ? (
                  filteredDoctors.map(doc => (
                    <div key={doc.id} onClick={() => { setSelectedDoctor(doc); navigate(Screen.DoctorDetails); }} className="bg-white dark:bg-slate-800 p-4 rounded-[2rem] shadow-sm border border-slate-100 dark:border-slate-700/50 flex flex-col cursor-pointer transition-all active:scale-[0.98] hover:shadow-md group">
                      <div className="flex gap-4 mb-5">
                        <div className="relative shrink-0">
                          <img className="w-20 h-20 rounded-3xl object-cover shadow-sm border border-slate-50" src={doc.image} alt="" />
                          {doc.online && <span className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 border-4 border-white dark:border-slate-800 rounded-full"></span>}
                        </div>
                        <div className="flex-1 pt-1 min-w-0">
                          <h3 className="font-bold text-lg leading-tight text-slate-900 dark:text-white truncate tracking-tight">{doc.name}</h3>
                          <p className="text-sm text-primary font-extrabold mt-1 uppercase tracking-wider text-[11px]">{doc.specialty}</p>
                          <p className="text-[11px] text-slate-400 font-bold mt-1.5 truncate opacity-70">{doc.hospital}</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between pt-5 border-t border-slate-50 dark:border-slate-700/50">
                        <div className="flex gap-4">
                          <div className="flex items-center gap-1.5"><span className="material-icons-round text-[16px] text-yellow-400">star</span><span className="text-xs font-extrabold">{doc.rating}</span></div>
                          <div className="flex items-center gap-1.5"><span className="material-icons-round text-[16px] text-primary">work</span><span className="text-xs font-extrabold">{doc.experience}Yrs</span></div>
                        </div>
                        <button className="bg-primary text-white text-[10px] font-extrabold px-6 py-2.5 rounded-[1rem] shadow-lg shadow-primary/10 uppercase tracking-widest active:scale-95 transition-all">Book Now</button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-20 text-center flex flex-col items-center animate-fade-in">
                    <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4">
                      <span className="material-icons-round text-slate-200 text-5xl">person_search</span>
                    </div>
                    <h3 className="text-lg font-bold mb-2">No Results Found</h3>
                    <p className="text-sm text-slate-400 font-medium max-w-[200px]">We couldn't find any specialist matching "{searchQuery}"</p>
                  </div>
                )}
               </div>
             </main>
           </div>
         );

       case Screen.DoctorDetails:
         if (!selectedDoctor) return null;
         return (
           <div className="h-full bg-background-light dark:bg-slate-900 flex flex-col relative overflow-hidden animate-slide-up">
             <nav className="absolute top-0 left-0 right-0 z-50 flex items-center justify-between p-6 bg-transparent">
               <button onClick={() => goBack()} className="p-2.5 bg-white/70 backdrop-blur-xl rounded-[1.25rem] shadow-sm border border-white/50 active:scale-90 transition-all"><span className="material-icons-round">arrow_back</span></button>
               <button className="p-2.5 bg-white/70 backdrop-blur-xl rounded-[1.25rem] shadow-sm border border-white/50 active:scale-90 transition-all"><span className="material-icons-round">favorite_border</span></button>
             </nav>
              <main className="flex-1 overflow-y-auto no-scrollbar pb-36">
                <div className="pt-24 px-6 flex flex-col items-center text-center">
                 <div className="relative mb-6">
                   <img className="w-32 h-32 rounded-[2.5rem] border-4 border-white dark:border-slate-800 shadow-2xl object-cover" src={selectedDoctor.image} alt="" />
                   <div className="absolute -bottom-2 right-4 bg-green-500 w-6 h-6 rounded-full border-4 border-white dark:border-slate-800"></div>
                 </div>
                 <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">{selectedDoctor.name}</h1>
                 <p className="text-primary font-extrabold mb-10 uppercase tracking-[0.2em] text-[11px] mt-1 bg-primary/5 px-4 py-1.5 rounded-full">{selectedDoctor.specialty}</p>
                 <div className="w-full grid grid-cols-3 gap-4 mb-10 bg-white dark:bg-slate-800 p-6 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-700/50">
                   <div className="text-center">
                     <p className="font-extrabold text-lg text-slate-900 dark:text-white">{selectedDoctor.experience}+</p>
                     <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider mt-0.5">Years</p>
                   </div>
                   <div className="text-center border-l border-r border-slate-100 dark:border-slate-700/50">
                     <p className="font-extrabold text-lg text-slate-900 dark:text-white">{selectedDoctor.patients}</p>
                     <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider mt-0.5">Patients</p>
                   </div>
                   <div className="text-center">
                     <p className="font-extrabold text-lg text-slate-900 dark:text-white">{selectedDoctor.rating}</p>
                     <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider mt-0.5">Rating</p>
                   </div>
                 </div>
                 <div className="w-full text-left space-y-4">
                   <h3 className="font-extrabold text-slate-900 dark:text-white mb-1 flex items-center gap-2 px-1 tracking-tight">Biography</h3>
                   <div className="bg-white/50 dark:bg-slate-800/50 p-6 rounded-[2rem] border border-slate-100 dark:border-slate-700/50">
                     <p className="text-sm text-slate-500 leading-relaxed font-medium">Dedicated specialist with over a decade of experience in treating complex conditions. Passionate about preventive care, digital diagnostics, and patient education. Committed to providing holistic care tailored to individual needs.</p>
                   </div>
                 </div>
               </div>
             </main>
              <div className="absolute bottom-0 left-0 right-0 px-8 py-8 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-6 shadow-2xl z-50 rounded-b-[2.5rem]">
               <div>
                 <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-[0.2em]">Session Fee</p>
                 <p className="text-2xl font-extrabold text-primary tracking-tighter">${selectedDoctor.price}.00</p>
               </div>
               <button onClick={() => navigate(Screen.Booking)} className="flex-1 bg-primary text-white font-extrabold py-5 rounded-[1.75rem] shadow-xl shadow-primary/30 active:scale-95 transition-all uppercase tracking-widest text-[11px]">Secure Booking</button>
             </div>
           </div>
         );

      case Screen.Booking:
        return (
          <div className="h-full bg-white dark:bg-slate-900 flex flex-col p-6 animate-slide-up">
            <header className="flex items-center justify-between mb-10 pt-4">
              <button onClick={() => goBack()} className="p-3 bg-slate-50 rounded-2xl transition-colors active:scale-90"><span className="material-icons-round">arrow_back</span></button>
              <h2 className="text-lg font-bold">Schedule Visit</h2>
              <div className="w-10"></div>
            </header>
            <div className="space-y-10 flex-1 overflow-y-auto no-scrollbar">
              <div>
                <h3 className="font-extrabold mb-5 px-1 text-slate-900 dark:text-white tracking-tight">Select Date</h3>
                <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
                  {[24, 25, 26, 27, 28].map((d, i) => (
                    <div key={i} className={`flex flex-col items-center justify-center min-w-[75px] h-28 rounded-[2rem] border-2 transition-all ${i === 0 ? 'bg-primary border-primary text-white shadow-xl shadow-primary/20' : 'border-slate-50 dark:border-slate-800'}`}>
                      <span className="text-[10px] uppercase font-extrabold opacity-60 tracking-widest">Oct</span>
                      <span className="text-2xl font-extrabold my-1">{d}</span>
                      <span className="text-[10px] font-extrabold uppercase opacity-60 tracking-wider">Wed</span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="font-extrabold mb-5 px-1 text-slate-900 dark:text-white tracking-tight">Available Slots</h3>
                <div className="grid grid-cols-3 gap-3">
                  {['09:00 AM', '10:00 AM', '11:30 AM', '02:00 PM', '04:00 PM', '06:00 PM'].map((t, i) => (
                    <button key={i} className={`py-4 rounded-2xl border-2 text-[10px] font-extrabold transition-all uppercase tracking-tighter ${i === 1 ? 'bg-primary border-primary text-white shadow-lg' : 'border-slate-50 dark:border-slate-800 text-slate-400'}`}>{t}</button>
                  ))}
                </div>
              </div>
              <div className="space-y-4 pb-10">
                <h3 className="font-extrabold px-1 text-slate-900 dark:text-white tracking-tight">Appointment Notes</h3>
                <textarea className="w-full p-6 bg-slate-50 dark:bg-slate-800 border-none rounded-[2rem] h-36 resize-none outline-none focus:ring-2 focus:ring-primary text-sm font-medium shadow-inner placeholder:text-slate-300" placeholder="Describe your symptoms or reason for visit..."></textarea>
              </div>
            </div>
            <div className="pt-2 pb-6">
              <button onClick={() => navigate(Screen.Confirmation)} className="w-full bg-primary text-white font-extrabold py-5 rounded-[2rem] shadow-2xl shadow-primary/30 active:scale-95 transition-all uppercase tracking-[0.2em] text-[11px]">Confirm & Pay</button>
            </div>
            <BottomNav active="visits" onNav={navigate} />
          </div>
        );

      case Screen.Confirmation:
        return (
          <div className="h-full bg-white dark:bg-slate-900 flex flex-col animate-fade-in">
             <div className="flex-1 flex flex-col items-center justify-center p-10 text-center">
                <div className="w-28 h-28 bg-green-500 rounded-[2.5rem] flex items-center justify-center text-white mb-10 shadow-2xl shadow-green-500/30 ring-8 ring-green-50">
                   <span className="material-icons-round text-6xl">check_circle</span>
                </div>
                <h1 className="text-3xl font-extrabold mb-5 text-slate-900 dark:text-white tracking-tight">Payment Successful!</h1>
                <p className="text-slate-400 font-medium mb-12 leading-relaxed px-4">Your video consultation has been secured and confirmed. We've sent details to your email.</p>
                <button onClick={() => navigate(Screen.Home)} className="w-full bg-slate-900 dark:bg-slate-700 text-white font-extrabold py-5 rounded-[2rem] shadow-xl shadow-slate-900/10 mb-6 uppercase tracking-[0.2em] text-[11px] active:scale-95 transition-all">Go to Dashboard</button>
                <button className="text-primary font-extrabold uppercase tracking-widest text-[11px] flex items-center gap-2 mx-auto active:opacity-50 transition-opacity"><span className="material-icons-round text-sm">event</span> Sync to Calendar</button>
             </div>
             <BottomNav active="visits" onNav={navigate} />
          </div>
        );

      case Screen.Profile:
        return (
          <div className="h-full bg-white dark:bg-slate-900 flex flex-col animate-fade-in">
            <header className="px-6 pt-16 pb-6 flex justify-between items-center">
              <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Profile</h1>
              <button onClick={() => setShowLogoutDialog(true)} className="p-3 rounded-2xl text-red-500 bg-red-50 dark:bg-red-900/10 transition-colors active:bg-red-100"><span className="material-icons-round">logout</span></button>
            </header>
            <main className="flex-1 px-6 space-y-8 pb-32 overflow-y-auto no-scrollbar">
              <div className="flex flex-col items-center pt-4">
                <div className="relative mb-6">
                  <img className="w-32 h-32 rounded-[3rem] object-cover border-4 border-slate-50 dark:border-slate-800 shadow-2xl" src="https://picsum.photos/seed/user/200/200" alt="" />
                  <button onClick={() => navigate(Screen.EditProfile)} className="absolute bottom-0 right-0 bg-primary text-white w-7 h-7 flex items-center justify-center rounded-lg border-2 border-white dark:border-slate-800 shadow-lg active:scale-90 transition-all"><span className="material-icons-round text-xs">edit</span></button>
                </div>
                <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Alex Martinez</h2>
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-[0.25em] mt-1">MRN-2023-004291</span>
                <div className="flex gap-3 mt-3">
                  <span className="px-4 py-1.5 bg-red-50 dark:bg-red-900/10 rounded-full text-[11px] font-extrabold text-red-500 uppercase tracking-widest">A+ Blood</span>
                  <span className="px-4 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-full text-[11px] font-extrabold text-slate-500 uppercase tracking-widest">28 Years</span>
                  <span className="px-4 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-full text-[11px] font-extrabold text-slate-500 uppercase tracking-widest">Male</span>
                </div>
              </div>
              <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] p-6 border border-slate-100 dark:border-slate-700/50 shadow-sm">
                <h3 className="text-[11px] font-extrabold uppercase tracking-[0.15em] text-slate-400 mb-5 px-1">Medical Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-2xl">
                    <span className="material-icons-round text-primary text-lg block mb-1">straighten</span>
                    <p className="text-xs text-slate-400 font-extrabold uppercase tracking-wider">Height</p>
                    <p className="font-extrabold text-slate-900 dark:text-white text-lg mt-0.5">5'10"</p>
                  </div>
                  <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-2xl">
                    <span className="material-icons-round text-primary text-lg block mb-1">monitor_weight</span>
                    <p className="text-xs text-slate-400 font-extrabold uppercase tracking-wider">Weight</p>
                    <p className="font-extrabold text-slate-900 dark:text-white text-lg mt-0.5">172 lbs</p>
                  </div>
                  <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-2xl">
                    <span className="material-icons-round text-orange-500 text-lg block mb-1">warning</span>
                    <p className="text-xs text-slate-400 font-extrabold uppercase tracking-wider">Allergies</p>
                    <p className="font-extrabold text-slate-900 dark:text-white text-sm mt-0.5">Penicillin, Peanuts</p>
                  </div>
                  <div className="p-4 bg-slate-50 dark:bg-slate-700/50 rounded-2xl">
                    <span className="material-icons-round text-primary text-lg block mb-1">contact_emergency</span>
                    <p className="text-xs text-slate-400 font-extrabold uppercase tracking-wider">Emergency</p>
                    <p className="font-extrabold text-slate-900 dark:text-white text-sm mt-0.5">Emma Martinez</p>
                    <p className="text-[9px] text-slate-400 font-bold">+1 555-0192</p>
                  </div>
                </div>
              </div>
              <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] p-6 border border-slate-100 dark:border-slate-700/50 shadow-sm">
                <h3 className="text-[11px] font-extrabold uppercase tracking-[0.15em] text-slate-400 mb-4 px-1">Insurance</h3>
                <div className="flex items-center gap-5">
                  <div className="w-14 h-14 bg-blue-50 dark:bg-blue-900/20 rounded-2xl flex items-center justify-center text-blue-600 shadow-sm shrink-0">
                    <span className="material-icons-round text-3xl">verified_user</span>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">BlueCross Shield</h4>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Member ID: XBC-4291-8372</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-[8px] font-extrabold uppercase bg-green-50 text-green-600 px-2 py-0.5 rounded-full tracking-wider">Active</span>
                      <span className="text-[8px] text-slate-400 font-bold">Coverage: $2,500 deductible</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                 <div onClick={() => navigate(Screen.ReportsList)} className="flex items-center justify-between p-6 bg-slate-50 dark:bg-slate-800 rounded-[2rem] cursor-pointer hover:bg-slate-100 transition-all shadow-sm group">
                    <div className="flex items-center gap-5"><div className="w-12 h-12 bg-white dark:bg-slate-700 rounded-2xl flex items-center justify-center text-primary shadow-sm group-hover:bg-primary group-hover:text-white transition-all"><span className="material-icons-round">description</span></div><span className="font-extrabold text-sm text-slate-700 dark:text-slate-200">Medical Records</span></div>
                    <span className="material-icons-round text-slate-300">chevron_right</span>
                 </div>
                 <div onClick={() => navigate(Screen.Medications)} className="flex items-center justify-between p-6 bg-slate-50 dark:bg-slate-800 rounded-[2rem] cursor-pointer hover:bg-slate-100 transition-all shadow-sm group">
                    <div className="flex items-center gap-5"><div className="w-12 h-12 bg-white dark:bg-slate-700 rounded-2xl flex items-center justify-center text-primary shadow-sm group-hover:bg-primary group-hover:text-white transition-all"><span className="material-icons-round">medication</span></div><span className="font-extrabold text-sm text-slate-700 dark:text-slate-200">Medications</span></div>
                    <span className="material-icons-round text-slate-300">chevron_right</span>
                 </div>
                 <div onClick={() => navigate(Screen.Appointments)} className="flex items-center justify-between p-6 bg-slate-50 dark:bg-slate-800 rounded-[2rem] cursor-pointer hover:bg-slate-100 transition-all shadow-sm group">
                    <div className="flex items-center gap-5"><div className="w-12 h-12 bg-white dark:bg-slate-700 rounded-2xl flex items-center justify-center text-primary shadow-sm group-hover:bg-primary group-hover:text-white transition-all"><span className="material-icons-round">calendar_month</span></div><span className="font-extrabold text-sm text-slate-700 dark:text-slate-200">Appointments</span></div>
                    <span className="material-icons-round text-slate-300">chevron_right</span>
                 </div>
                 <div onClick={() => navigate(Screen.Billing)} className="flex items-center justify-between p-6 bg-slate-50 dark:bg-slate-800 rounded-[2rem] cursor-pointer hover:bg-slate-100 transition-all shadow-sm group">
                    <div className="flex items-center gap-5"><div className="w-12 h-12 bg-white dark:bg-slate-700 rounded-2xl flex items-center justify-center text-primary shadow-sm group-hover:bg-primary group-hover:text-white transition-all"><span className="material-icons-round">payment</span></div><span className="font-extrabold text-sm text-slate-700 dark:text-slate-200">Billing & Payment</span></div>
                    <span className="material-icons-round text-slate-300">chevron_right</span>
                 </div>
                 <div onClick={() => navigate(Screen.EditProfile)} className="flex items-center justify-between p-6 bg-slate-50 dark:bg-slate-800 rounded-[2rem] cursor-pointer hover:bg-slate-100 transition-all shadow-sm group">
                    <div className="flex items-center gap-5"><div className="w-12 h-12 bg-white dark:bg-slate-700 rounded-2xl flex items-center justify-center text-primary shadow-sm group-hover:bg-primary group-hover:text-white transition-all"><span className="material-icons-round">settings</span></div><span className="font-extrabold text-sm text-slate-700 dark:text-slate-200">Account Settings</span></div>
                    <span className="material-icons-round text-slate-300">chevron_right</span>
                 </div>
              </div>
            </main>
            <BottomNav active="profile" onNav={navigate} />
            {showLogoutDialog && (
              <div className="fixed inset-0 z-[100] flex items-center justify-center p-8 animate-fade-in">
                 <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setShowLogoutDialog(false)}></div>
                 <div className="relative bg-white dark:bg-slate-800 rounded-[3rem] p-10 w-full max-w-xs text-center animate-scale-in shadow-2xl ring-1 ring-slate-100">
                    <div className="w-20 h-20 bg-red-50 dark:bg-red-900/10 text-red-500 rounded-[1.75rem] flex items-center justify-center mx-auto mb-8 shadow-sm ring-8 ring-red-50/30"><span className="material-icons-round text-4xl">logout</span></div>
                    <h3 className="text-2xl font-extrabold mb-3 text-slate-900 dark:text-white tracking-tight">Logout?</h3>
                    <p className="text-slate-500 text-sm mb-10 font-medium leading-relaxed">Are you sure you want to exit your session? You'll need to re-authenticate next time.</p>
                    <div className="flex flex-col gap-3">
                       <button onClick={() => { setShowLogoutDialog(false); navigate(Screen.Login); }} className="w-full py-5 bg-red-500 text-white rounded-[1.5rem] font-extrabold text-[11px] uppercase tracking-widest shadow-xl shadow-red-500/20 active:scale-95 transition-all">Yes, End Session</button>
                       <button onClick={() => setShowLogoutDialog(false)} className="w-full py-5 bg-slate-50 dark:bg-slate-700 rounded-[1.5rem] font-extrabold text-[11px] uppercase tracking-widest text-slate-400 active:scale-95 transition-all">Go Back</button>
                    </div>
                 </div>
              </div>
            )}
          </div>
        );

      case Screen.EditProfile:
        return (
          <div className="h-full bg-white dark:bg-slate-900 flex flex-col animate-slide-right">
             <header className="pt-16 pb-4 px-6 flex items-center gap-4 border-b border-slate-50 dark:border-slate-800">
                <button onClick={() => goBack()} className="p-2 bg-slate-50 rounded-xl active:scale-90 transition-all"><span className="material-icons-round">arrow_back</span></button>
                <h1 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">Account Settings</h1>
            </header>
            <main className="p-6 flex-1 space-y-8 overflow-y-auto no-scrollbar">
               <div className="flex flex-col items-center mb-4 pt-4">
                  <div className="relative">
                    <img className="w-32 h-32 rounded-[3rem] object-cover border-4 border-primary/10 shadow-xl grayscale-[0.1]" src="https://picsum.photos/seed/user/200/200" alt="" />
                    <button className="absolute bottom-1 right-1 bg-primary text-white p-3.5 rounded-2xl border-4 border-white dark:border-slate-900 shadow-xl active:scale-90 transition-all"><span className="material-icons-round text-sm">camera_alt</span></button>
                  </div>
               </div>
               <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[11px] font-extrabold text-slate-400 uppercase px-3 tracking-[0.2em]">Full Legal Name</label>
                    <input className="w-full p-6 bg-slate-50 dark:bg-slate-800 border-none rounded-[2rem] outline-none focus:ring-2 focus:ring-primary font-bold shadow-inner" defaultValue="Alex Martinez" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[11px] font-extrabold text-slate-400 uppercase px-3 tracking-[0.2em]">Email Contact</label>
                    <input className="w-full p-6 bg-slate-50 dark:bg-slate-800 border-none rounded-[2rem] outline-none focus:ring-2 focus:ring-primary font-bold shadow-inner" defaultValue="alex.martinez@gmail.com" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[11px] font-extrabold text-slate-400 uppercase px-3 tracking-[0.2em]">Gender</label>
                      <select className="w-full p-6 bg-slate-50 dark:bg-slate-800 border-none rounded-[2rem] appearance-none outline-none focus:ring-2 focus:ring-primary font-bold shadow-inner">
                         <option>Male</option>
                         <option>Female</option>
                         <option>Other</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[11px] font-extrabold text-slate-400 uppercase px-3 tracking-[0.2em]">DOB</label>
                      <input className="w-full p-6 bg-slate-50 dark:bg-slate-800 border-none rounded-[2rem] outline-none focus:ring-2 focus:ring-primary font-bold shadow-inner" type="date" defaultValue="1995-08-12" />
                    </div>
                  </div>
               </div>
               <button onClick={() => navigate(Screen.Profile)} className="w-full bg-primary text-white font-extrabold py-5 rounded-[2rem] shadow-2xl shadow-primary/30 mt-10 active:scale-95 transition-all uppercase tracking-[0.2em] text-[11px] mb-10">Save All Changes</button>
             </main>
             <BottomNav active="profile" onNav={navigate} />
           </div>
         );

       case Screen.ChatList:
        return (
          <div className="h-full bg-white dark:bg-slate-900 flex flex-col animate-fade-in">
            <header className="pt-16 px-6 pb-6">
              <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-10 tracking-tight">Discussions</h1>
              <div className="relative">
                <span className="material-icons-round absolute left-5 top-1/2 -translate-y-1/2 text-slate-400">search</span>
                <input className="w-full pl-14 pr-8 py-5 bg-slate-50 dark:bg-slate-800 border-none rounded-[2.5rem] outline-none focus:ring-2 focus:ring-primary shadow-inner text-sm" placeholder="Search by name or clinic..." />
              </div>
            </header>
            <main className="flex-1 overflow-y-auto px-6 no-scrollbar pb-32">
               <div className="space-y-6">
                 <div onClick={() => { 
                    setActiveChat({ doctor: { name: 'Health AI Assistant', image: '' } } as any); 
                    setMessages([{ text: "How can I help you today?", isMe: false }]);
                    navigate(Screen.ChatRoom); 
                  }} className="flex gap-5 items-center p-5 rounded-[2.5rem] cursor-pointer hover:bg-slate-50 transition-all shadow-sm bg-slate-50/50 group border border-slate-50/50">
                    <div className="w-16 h-16 bg-primary/10 rounded-[1.75rem] flex items-center justify-center text-primary font-extrabold text-xl shadow-inner group-hover:bg-primary group-hover:text-white transition-all">AI</div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-extrabold text-slate-900 dark:text-white tracking-tight">Health AI Assistant</h3>
                      <p className="text-[11px] text-slate-400 font-bold truncate tracking-wide mt-0.5 uppercase opacity-70">Instant medical check...</p>
                    </div>
                    <span className="material-icons-round text-primary/30">auto_awesome</span>
                 </div>
                 {conversations.map(c => (
                    <div key={c.id} onClick={() => { 
                        setActiveChat(c);
                        setMessages(MOCK_MESSAGES[c.id] || []);
                        setConversations(prev => prev.map(conv => conv.id === c.id ? { ...conv, unreadCount: 0 } : conv));
                        navigate(Screen.ChatRoom); 
                      }} className="flex gap-5 items-center p-5 rounded-[2.5rem] cursor-pointer hover:bg-slate-50 transition-all group">
                       <img className="w-16 h-16 rounded-[1.75rem] object-cover shadow-md group-hover:shadow-lg transition-all" src={c.doctor.image} alt="" />
                       <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-center mb-0.5"><h3 className="font-extrabold text-slate-900 dark:text-white truncate tracking-tight">{c.doctor.name}</h3><span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-widest">{c.time}</span></div>
                          <p className="text-xs text-slate-400 font-medium truncate opacity-80">{c.lastMessage}</p>
                       </div>
                       {c.unreadCount > 0 && <div className="shrink-0 w-6 h-6 bg-primary rounded-full flex items-center justify-center text-[10px] text-white font-extrabold ring-4 ring-primary/10 shadow-lg">{c.unreadCount}</div>}
                    </div>
                 ))}
               </div>
            </main>
            <BottomNav active="chat" onNav={navigate} />
          </div>
        );

       case Screen.ChatRoom:
         return (
           <div className="h-full bg-slate-50 dark:bg-slate-900 flex flex-col animate-slide-right">
             <header className="px-6 py-4 pt-16 bg-white dark:bg-slate-800 flex items-center gap-5 shadow-sm z-10 border-b border-slate-50 dark:border-slate-800 rounded-b-[2rem]">
               <button onClick={() => goBack()} className="p-2 bg-slate-50 rounded-xl"><span className="material-icons-round text-slate-700">arrow_back</span></button>
               <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-[1.25rem] overflow-hidden flex items-center justify-center shadow-inner ring-1 ring-slate-100">
                     {activeChat?.doctor.image ? <img src={activeChat.doctor.image} className="w-full h-full object-cover" /> : <span className="text-primary font-extrabold">AI</span>}
                  </div>
                  <div>
                    <h3 className="font-extrabold text-[15px] text-slate-900 dark:text-white tracking-tight">{activeChat?.doctor.name}</h3>
                    <div className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 bg-green-500 rounded-full shadow-[0_0_8px_rgba(34,197,94,0.6)]"></span><span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-widest">Active Now</span></div>
                  </div>
               </div>
             </header>
              <main className="flex-1 p-6 space-y-6 overflow-y-auto no-scrollbar pb-28">
                 {messages.map((m, i) => (
                   <div key={i} className={`flex ${m.isMe ? 'justify-end' : 'justify-start'} animate-slide-up`}>
                     <div className={`p-5 rounded-[2rem] max-w-[85%] text-sm leading-relaxed font-medium shadow-sm transition-all ${m.isMe ? 'bg-primary text-white rounded-tr-none shadow-primary/20 ring-1 ring-primary-hover' : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-tl-none ring-1 ring-slate-100 dark:ring-slate-700/50'}`}>
                        {m.text}
                     </div>
                   </div>
                 ))}
                 {isTyping && <div className="flex gap-2 items-center text-[9px] text-slate-400 font-extrabold uppercase tracking-[0.2em] px-4 animate-pulse"><span className="w-1 h-1 bg-primary rounded-full"></span> Thinking...</div>}
              </main>
              <div className="absolute bottom-0 left-0 right-0 px-6 py-6 bg-white/90 dark:bg-slate-800/90 backdrop-blur-xl border-t border-slate-100 dark:border-slate-700 flex gap-4 items-center shadow-2xl z-50 rounded-b-[2.5rem]">
                <input 
                  onKeyPress={(e) => { if (e.key === 'Enter') { sendMessage((e.target as any).value); (e.target as any).value = ''; }}}
                  className="flex-1 p-5 bg-slate-50 dark:bg-slate-700 border-none rounded-[2rem] outline-none focus:ring-2 focus:ring-primary text-sm font-medium shadow-inner placeholder:text-slate-300" placeholder="Ask anything about health..." 
                />
                <button onClick={() => { 
                  const input = document.querySelector('input') as HTMLInputElement;
                  if (input && input.value) { sendMessage(input.value); input.value = ''; }
                }} className="w-14 h-14 bg-primary text-white rounded-[1.5rem] flex items-center justify-center shadow-xl shadow-primary/30 active:scale-90 transition-all"><span className="material-icons-round text-2xl">send</span></button>
              </div>
            </div>
          );

      case Screen.Billing:
        return (
          <div className="h-full bg-background-light dark:bg-slate-900 flex flex-col animate-fade-in">
            <header className="pt-16 pb-6 px-6 bg-white dark:bg-slate-800 rounded-b-[2rem] shadow-sm">
              <div className="flex items-center gap-4 mb-6">
                <button onClick={() => goBack()} className="p-2 bg-slate-50 rounded-xl"><span className="material-icons-round">arrow_back</span></button>
                <h1 className="text-2xl font-bold">Billing & Payment</h1>
              </div>
            </header>
            <main className="flex-1 overflow-y-auto px-6 space-y-6 no-scrollbar pb-24 pt-6">
              <div className="bg-slate-900 dark:bg-slate-800 rounded-[2.5rem] p-7 text-white relative overflow-hidden shadow-xl">
                <div className="relative z-10">
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-slate-400 mb-2">Total Spent This Month</p>
                  <p className="text-4xl font-extrabold tracking-tight">$248.00</p>
                  <div className="flex items-center gap-2 mt-3">
                    <span className="text-[11px] font-extrabold text-green-400 bg-green-400/10 px-3 py-1 rounded-full">+12.5%</span>
                    <span className="text-[11px] text-slate-400 font-medium">vs last month</span>
                  </div>
                </div>
                <div className="absolute -top-6 -right-6 w-40 h-40 bg-primary/20 rounded-full blur-3xl"></div>
                <span className="material-icons-round absolute top-1/2 -translate-y-1/2 right-6 text-7xl text-white/5 pointer-events-none">credit_card</span>
              </div>
              <section>
                <div className="flex justify-between items-center mb-4 px-1">
                  <h3 className="text-[11px] font-extrabold uppercase tracking-[0.15em] text-slate-400">Saved Cards</h3>
                  <button className="text-primary text-[11px] font-extrabold uppercase tracking-wider">+ Add New</button>
                </div>
                <div className="space-y-3">
                  {[
                    { brand: 'Visa', last4: '4242', expiry: '12/27', color: 'bg-blue-500', isDefault: true },
                    { brand: 'Mastercard', last4: '8888', expiry: '08/26', color: 'bg-slate-700', isDefault: false },
                  ].map((card, i) => (
                    <div key={i} className="p-5 bg-white dark:bg-slate-800 rounded-[2rem] border border-slate-100 dark:border-slate-700/50 flex items-center gap-4 shadow-sm group cursor-pointer hover:shadow-md transition-all">
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-md ${card.color} group-hover:scale-105 transition-transform`}>
                        <span className="material-icons-round text-3xl">credit_card</span>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-sm text-slate-900 dark:text-white">{card.brand}</h4>
                          {card.isDefault && <span className="text-[8px] font-extrabold uppercase bg-primary/10 text-primary px-2 py-0.5 rounded-full tracking-wider">Default</span>}
                        </div>
                        <p className="text-xs text-slate-400 font-bold tracking-wider mt-0.5">&bull;&bull;&bull;&bull; {card.last4} &nbsp;|&nbsp; Expires {card.expiry}</p>
                      </div>
                      <button className="p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
                        <span className="material-icons-round text-slate-400 text-lg">more_vert</span>
                      </button>
                    </div>
                  ))}
                </div>
              </section>
              <section>
                <h3 className="text-[11px] font-extrabold uppercase tracking-[0.15em] text-slate-400 mb-4 px-1">Recent Transactions</h3>
                <div className="space-y-3">
                  {[
                    { doctor: 'Dr. Sarah Johnson', service: 'Video Consultation', date: 'Oct 28, 2023', amount: '$50.00', status: 'completed' },
                    { doctor: 'Dr. Emily Chen', service: 'Dermatology Checkup', date: 'Oct 22, 2023', amount: '$45.00', status: 'completed' },
                    { doctor: 'City Central Labs', service: 'Blood Work Panel', date: 'Oct 15, 2023', amount: '$88.00', status: 'completed' },
                    { doctor: 'MediCare Pharmacy', service: 'Prescription Refill', date: 'Oct 10, 2023', amount: '$35.00', status: 'completed' },
                    { doctor: 'Dr. Mark Stevens', service: 'Neurology Follow-up', date: 'Oct 05, 2023', amount: '$65.00', status: 'pending' },
                  ].map((tx, i) => (
                    <div key={i} className="p-4 bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700/50 flex items-center justify-between shadow-sm group hover:shadow-md transition-all cursor-pointer">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm ${tx.status === 'pending' ? 'bg-orange-50 text-orange-500' : 'bg-green-50 text-green-500'}`}>
                          <span className="material-icons-round">{tx.status === 'pending' ? 'pending' : 'check_circle'}</span>
                        </div>
                        <div>
                          <h4 className="font-bold text-sm tracking-tight text-slate-900 dark:text-white">{tx.doctor}</h4>
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{tx.service} &bull; {tx.date}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-extrabold text-sm text-slate-900 dark:text-white">{tx.amount}</p>
                        <span className={`text-[8px] font-extrabold uppercase tracking-widest ${tx.status === 'pending' ? 'text-orange-500' : 'text-green-500'}`}>{tx.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </main>
            <BottomNav active="profile" onNav={navigate} />
          </div>
        );

      case Screen.Medications:
        return (
          <div className="h-full bg-background-light dark:bg-slate-900 flex flex-col animate-fade-in">
            <header className="pt-16 pb-6 px-6 bg-white dark:bg-slate-800 rounded-b-[2rem] shadow-sm">
              <div className="flex items-center gap-4 mb-8">
                <button onClick={() => goBack()} className="p-2 bg-slate-50 rounded-xl"><span className="material-icons-round">arrow_back</span></button>
                <h1 className="text-2xl font-bold">Medications</h1>
              </div>
              <div className="relative">
                <span className="material-icons-round absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">search</span>
                <input className="w-full pl-12 pr-6 py-4 bg-slate-50 dark:bg-slate-700 border-none rounded-3xl outline-none focus:ring-2 focus:ring-primary text-sm shadow-inner" placeholder="Search medications..." />
              </div>
            </header>
            <main className="flex-1 overflow-y-auto px-6 space-y-8 no-scrollbar pb-24 pt-6">
              <section>
                <h3 className="text-[11px] font-extrabold uppercase tracking-[0.15em] text-slate-400 mb-4 px-1">Active Prescriptions</h3>
                <div className="space-y-4">
                  {[
                    { name: 'Amoxicillin', dosage: '500mg', frequency: '3x daily', doctor: 'Dr. Sarah Johnson', prescribed: 'Oct 20, 2023', refills: 1, type: 'Antibiotic', color: 'bg-blue-50 text-blue-500' },
                    { name: 'Lisinopril', dosage: '10mg', frequency: '1x daily', doctor: 'Dr. Mark Stevens', prescribed: 'Oct 12, 2023', refills: 2, type: 'Blood Pressure', color: 'bg-teal-50 text-teal-500' },
                    { name: 'Metformin', dosage: '850mg', frequency: '2x daily', doctor: 'Dr. Sarah Johnson', prescribed: 'Sep 28, 2023', refills: 0, type: 'Diabetes', color: 'bg-orange-50 text-orange-500' },
                  ].map((med, i) => (
                    <div key={i} className="p-5 bg-white dark:bg-slate-800 rounded-[2rem] border border-slate-100 dark:border-slate-700/50 shadow-sm group hover:shadow-md transition-all cursor-pointer">
                      <div className="flex items-center gap-4 mb-4">
                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-sm ${med.color} group-hover:scale-105 transition-transform`}>
                          <span className="material-icons-round text-2xl">medication</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h4 className="font-bold text-sm text-slate-900 dark:text-white truncate">{med.name}</h4>
                            <span className="text-[8px] font-extrabold uppercase bg-green-50 text-green-600 px-2 py-0.5 rounded-full tracking-wider shrink-0">Active</span>
                          </div>
                          <p className="text-xs text-slate-400 font-bold mt-0.5">{med.dosage} &bull; {med.frequency}</p>
                        </div>
                      </div>
                      <div className="pt-4 border-t border-slate-50 dark:border-slate-700/50 flex items-center justify-between">
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{med.doctor} &bull; {med.prescribed}</p>
                        <div className="flex items-center gap-2">
                          {med.refills > 0 ? (
                            <span className="text-[9px] font-extrabold uppercase text-primary bg-primary/5 px-3 py-1 rounded-full tracking-wider">{med.refills} Refill{med.refills > 1 ? 's' : ''} Left</span>
                          ) : (
                            <span className="text-[9px] font-extrabold uppercase text-red-500 bg-red-50 px-3 py-1 rounded-full tracking-wider">No Refills</span>
                          )}
                          <span className="material-icons-round text-slate-300 text-lg">chevron_right</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
              <section>
                <h3 className="text-[11px] font-extrabold uppercase tracking-[0.15em] text-slate-400 mb-4 px-1">Completed</h3>
                <div className="space-y-3">
                  {[
                    { name: 'Ibuprofen', dosage: '400mg', frequency: 'As needed', doctor: 'Dr. Emily Chen', prescribed: 'Aug 15, 2023', type: 'Pain Relief' },
                    { name: 'Azithromycin', dosage: '250mg', frequency: '1x daily', doctor: 'Dr. James Wilson', prescribed: 'Jul 10, 2023', type: 'Antibiotic' },
                  ].map((med, i) => (
                    <div key={i} className="p-5 bg-white dark:bg-slate-800 rounded-[2rem] border border-slate-100 dark:border-slate-700/50 shadow-sm opacity-70 group hover:opacity-100 transition-all cursor-pointer">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-sm bg-slate-100 text-slate-400 group-hover:scale-105 transition-transform">
                          <span className="material-icons-round text-2xl">medication</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h4 className="font-bold text-sm text-slate-900 dark:text-white truncate">{med.name}</h4>
                            <span className="text-[8px] font-extrabold uppercase bg-slate-100 text-slate-400 px-2 py-0.5 rounded-full tracking-wider shrink-0">Completed</span>
                          </div>
                          <p className="text-xs text-slate-400 font-bold mt-0.5">{med.dosage} &bull; {med.frequency}</p>
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1.5">{med.doctor} &bull; {med.prescribed}</p>
                        </div>
                        <span className="material-icons-round text-slate-300 text-lg">chevron_right</span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </main>
            <BottomNav active="profile" onNav={navigate} />
          </div>
        );

      case Screen.Appointments:
        return (
          <div className="h-full bg-background-light dark:bg-slate-900 flex flex-col animate-fade-in">
            <header className="pt-16 pb-6 px-6 bg-white dark:bg-slate-800 rounded-b-[2rem] shadow-sm">
              <div className="flex items-center gap-4 mb-6">
                <button onClick={() => goBack()} className="p-2 bg-slate-50 rounded-xl"><span className="material-icons-round">arrow_back</span></button>
                <h1 className="text-2xl font-bold">Appointments</h1>
              </div>
            </header>
            <main className="flex-1 overflow-y-auto px-6 space-y-8 no-scrollbar pb-24 pt-6">
              <section>
                <div className="flex justify-between items-center mb-4 px-1">
                  <h3 className="text-[11px] font-extrabold uppercase tracking-[0.15em] text-slate-400">Upcoming</h3>
                  <button className="text-primary text-[11px] font-extrabold uppercase tracking-wider">Schedule New</button>
                </div>
                <div className="space-y-4">
                  {[
                    { doctor: 'Dr. Sarah Johnson', specialty: 'Cardiologist', image: 'https://picsum.photos/seed/doc1/400/400', date: 'Nov 15, 2023', time: '10:00 AM', type: 'Video Consultation', status: 'confirmed' },
                    { doctor: 'Dr. Mark Stevens', specialty: 'Neurologist', image: 'https://picsum.photos/seed/doc2/400/400', date: 'Nov 20, 2023', time: '02:30 PM', type: 'In-Person Visit', status: 'pending' },
                  ].map((apt, i) => (
                    <div key={i} className="p-5 bg-white dark:bg-slate-800 rounded-[2rem] border border-slate-100 dark:border-slate-700/50 shadow-sm group hover:shadow-md transition-all">
                      <div className="flex items-center gap-4 mb-5">
                        <div className="relative shrink-0">
                          <img className="w-16 h-16 rounded-2xl object-cover shadow-sm" src={apt.image} alt="" />
                          <span className={`absolute -bottom-1 -right-1 w-4 h-4 border-2 border-white dark:border-slate-800 rounded-full ${apt.status === 'confirmed' ? 'bg-green-500' : 'bg-orange-500'}`}></span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-bold text-sm text-slate-900 dark:text-white">{apt.doctor}</h4>
                          <p className="text-[10px] text-primary font-extrabold uppercase tracking-wider mt-0.5">{apt.specialty}</p>
                          <div className="flex items-center gap-2 mt-2">
                            <span className={`text-[9px] font-extrabold uppercase px-2.5 py-0.5 rounded-full tracking-wider ${apt.status === 'confirmed' ? 'bg-green-50 text-green-600' : 'bg-orange-50 text-orange-500'}`}>{apt.status === 'confirmed' ? 'Confirmed' : 'Pending'}</span>
                            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">{apt.type}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between pt-4 border-t border-slate-50 dark:border-slate-700/50">
                        <div className="flex items-center gap-2 text-slate-400">
                          <span className="material-icons-round text-sm">calendar_today</span>
                          <span className="text-[10px] font-extrabold uppercase tracking-wider">{apt.date}</span>
                          <span className="material-icons-round text-sm ml-1">schedule</span>
                          <span className="text-[10px] font-extrabold uppercase tracking-wider">{apt.time}</span>
                        </div>
                        <div className="flex gap-2">
                          <button className="text-[10px] font-extrabold uppercase bg-primary text-white px-5 py-2.5 rounded-xl shadow-lg shadow-primary/20 active:scale-95 transition-all tracking-wider">Join</button>
                          <button className="text-[10px] font-extrabold uppercase bg-slate-50 dark:bg-slate-700/50 text-slate-400 px-4 py-2.5 rounded-xl active:scale-95 transition-all tracking-wider">Reschedule</button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
              <section>
                <h3 className="text-[11px] font-extrabold uppercase tracking-[0.15em] text-slate-400 mb-4 px-1">Past Appointments</h3>
                <div className="space-y-3">
                  {[
                    { doctor: 'Dr. Emily Chen', specialty: 'Dermatologist', image: 'https://picsum.photos/seed/doc3/400/400', date: 'Oct 22, 2023', time: '11:00 AM', type: 'Video Consultation', status: 'completed' },
                    { doctor: 'Dr. James Wilson', specialty: 'General Surgeon', image: 'https://picsum.photos/seed/doc4/400/400', date: 'Oct 08, 2023', time: '09:30 AM', type: 'In-Person Visit', status: 'completed' },
                    { doctor: 'Dr. Sarah Johnson', specialty: 'Cardiologist', image: 'https://picsum.photos/seed/doc1/400/400', date: 'Sep 25, 2023', time: '02:00 PM', type: 'Follow-up', status: 'cancelled' },
                  ].map((apt, i) => (
                    <div key={i} className="p-4 bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700/50 flex items-center gap-4 shadow-sm group hover:shadow-md transition-all cursor-pointer" style={{ opacity: apt.status === 'cancelled' ? 0.6 : 1 }}>
                      <img className="w-14 h-14 rounded-2xl object-cover shadow-sm shrink-0" src={apt.image} alt="" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-sm text-slate-900 dark:text-white">{apt.doctor}</h4>
                          <span className={`text-[8px] font-extrabold uppercase px-2 py-0.5 rounded-full tracking-wider shrink-0 ${apt.status === 'completed' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-500'}`}>{apt.status === 'completed' ? 'Completed' : 'Cancelled'}</span>
                        </div>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">{apt.specialty} &bull; {apt.type}</p>
                        <p className="text-[10px] text-slate-400 font-bold mt-1">{apt.date} &bull; {apt.time}</p>
                      </div>
                      <span className="material-icons-round text-slate-300 text-lg">chevron_right</span>
                    </div>
                  ))}
                </div>
              </section>
            </main>
            <BottomNav active="profile" onNav={navigate} />
          </div>
        );

      default:
        return <div className="h-full flex items-center justify-center p-10 text-center">
          <div>
            <span className="material-icons-round text-6xl text-slate-200 mb-6">error_outline</span>
            <h2 className="text-xl font-bold mb-4">Screen not implemented</h2>
            <button onClick={() => navigate(Screen.Home)} className="bg-primary text-white px-8 py-3 rounded-2xl font-bold uppercase text-xs tracking-widest">Back Home</button>
          </div>
        </div>;
    }
  };

  return (
    <MobileFrameWrapper>
      <div className="max-w-md mx-auto h-full overflow-hidden relative bg-white dark:bg-background-dark font-display text-slate-900 dark:text-white select-none">
        <React.Fragment key={currentScreen}>
          {renderScreen()}
        </React.Fragment>
        {/* iOS Style Home Indicator */}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-32 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full z-[60] pointer-events-none opacity-30"></div>
      </div>
    </MobileFrameWrapper>
  );
};

export default App;
