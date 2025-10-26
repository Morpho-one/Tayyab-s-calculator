import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import './index.css' 




import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, doc, onSnapshot, collection, query, addDoc, serverTimestamp, deleteDoc } from 'firebase/firestore';
import { getAnalytics } from "firebase/analytics";


// --- Firebase Configuration (Provided by User) ---
const firebaseConfig = {
  apiKey: "AIzaSyDyQnlZ28gjg9P4v1SSjdcx5zmUa4GoN4U",
  authDomain: "my-expense-sheet-83edd.firebaseapp.com",
  projectId: "my-expense-sheet-83edd",
  storageBucket: "my-expense-sheet-83edd.firebasestorage.app",
  messagingSenderId: "659806411491",
  appId: "1:659806411491:web:7a831e885b1b2601ba83d6",
  measurementId: "G-0T3V9WPTWL"
};


// --- Firebase Initialization ---
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
const analytics = getAnalytics(app);
const appId = firebaseConfig.projectId; // Use project ID as the app ID
const initialAuthToken = null; // Use anonymous sign-in by default


// --- Icon Library (Inline SVGs for Reliability) ---
const IconLibrary = {
    Sun: (props) => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>),
    Moon: (props) => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>),
    ArrowUpRight: (props) => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M7 17l9.2-9.2M17 17V7H7"/></svg>),
ArrowDownLeft: (props) => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M17 7L7 17m0 0h10M7 17V7"/></svg>),
    Wallet: (props) => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/></svg>),
    Plus: (props) => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M5 12h14"/><path d="M12 5v14"/></svg>),
    X: (props) => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>),
    Loader2: (props) => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>),
    House: (props) => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>),
    Zap: (props) => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>),
    Users: (props) => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>),
    DollarSign: (props) => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><line x1="12" x2="12" y1="2" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>),
    Pill: (props) => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="m10.5 20.5

        10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/></svg>),
    Dumbbell: (props) => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><rect x="1" y="8" width="5" height="8" rx="2"/><rect x="18" y="8" width="5" height="8" rx="2"/><line x1="6" y1="12" x2="18" y2="12"/></svg>),
    Syringe: (props) => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="m18 2 4 4"/><path d="m17 7-3.4 3.4"/><path d="M11.5 15.5 2 22"/><path d="m14 9-1-1"/><path d="m7 16 4-4"/><path d="m20 4-3 3"/><path d="m3 21 3-3"/></svg>),
    Bike: (props) => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><path d="M15 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm-3 11.5V6l-3-1-3 4h3l3 4Z"/><path d="m11.5 6.5 3 4.5"/></svg>),
    Droplet: (props) => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/></svg>),
    Flame: (props) => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>),
    Wifi: (props) => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" x2="12.01" y1="20" y2="20"/></svg>),
    ShoppingCart: (props) => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>),
    Car: (props) => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0

        2 12v4c0 .6.4 1 1 1h2"/><path d="M7 17h10"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg>),
    PaintRoller: (props) => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M2 12V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3"/><path d="M18 10V3"/><path d="M12 10V3"/><path d="M7 10V3"/><path d="M22 12H2"/><path d="M15 12v3a3 3 0 0 0 3 3h0a3 3 0 0 0 3-3V12h-6Z"/><path d="M9 12v3a3 3 0 0 0 3 3h0a3 3 0 0 0 3-3V12H9Z"/></svg>),
    Download: (props) => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>),
    Upload: (props) => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>),
    MoreHorizontal: (props) => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>),
};
const { Sun, Moon, ArrowUpRight, ArrowDownLeft, Wallet, Plus, X, Loader2, Zap, Users, DollarSign, Pill, House, Dumbbell, Syringe, Bike, Droplet, Flame, Wifi, ShoppingCart, Car, PaintRoller, Download, Upload, MoreHorizontal } = IconLibrary;




// --- App Configuration ---
const PUBLIC_COLLECTION_PATH = `/artifacts/${appId}/public/data/transactions`;
const TRANSACTION_TYPES = { INCOME: 'income', EXPENSE: 'expense' };


const CATEGORIES = {
    [TRANSACTION_TYPES.INCOME]: [
        { name: "Talon's Payout", icon: DollarSign },
        { name: "Marc's Payout", icon: DollarSign },
        { name: 'Other', icon: Zap },
    ],
    [TRANSACTION_TYPES.EXPENSE]: {
        'Personal': {
            icon: Users,
            subcategories: [
                { name: 'GYM', icon: Dumbbell },
{ name: 'Multi-Vitamins', icon: Pill },
                { name: 'PRP', icon: Syringe },
                { name: 'Bike Petrol', icon: Bike },
                { name: 'Other', icon: MoreHorizontal }
            ]
        },
        'Utilities': {
            icon: Zap,
            subcategories: [
                { name: 'FESCO', icon: Zap },
                { name: 'WASA', icon: Droplet },
                { name: 'SNGPL', icon: Flame },
                { name: 'Stormfiber', icon: Wifi }
            ]
        },
        'Home Expense': {
            icon: House,
            subcategories: [
                { name: 'Medicines', icon: Pill },
                { name: 'Groceries', icon: ShoppingCart },
                { name: 'Travel', icon: Car },
                { name: 'Renovation', icon: PaintRoller },
                { name: 'Other', icon: MoreHorizontal }
            ]
        }
    }
};


const INITIAL_FORM_STATE = { type: TRANSACTION_TYPES.EXPENSE, amount: '', category: 'Personal', subcategory: 'GYM', date: new Date().toISOString().substring(0, 10), description: '' };


// --- Utility Functions ---
const formatCurrency = (amount) => (parseFloat(amount) || 0).toLocaleString('en-PK', { style: 'currency', currency: 'PKR', minimumFractionDigits: 0 });
const formatDate = (dateString) => new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });


// --- Firebase Hooks ---
const useAuth = () => {
    const [userId, setUserId] = useState(null);
    useEffect(() => {
try {
            const signIn = async () => {
                try {
                    if (initialAuthToken) await signInWithCustomToken(auth, initialAuthToken);
                    else await signInAnonymously(auth);
                } catch (error) {
                    console.error("Auth Error:", error);
                    if (error.code === 'auth/configuration-not-found') {
                        console.error("Firebase Auth Error: Anonymous Sign-In is not enabled. Please enable it in your Firebase project console (Authentication > Sign-in method > Anonymous).");
                    }
                }
            };
            const unsubscribe = onAuthStateChanged(auth, user => user && setUserId(user.uid));
            signIn();
            return () => unsubscribe();
        } catch (e) { console.error("Auth Init Error:", e); }
    }, []);
    return { userId };
};


const useTransactions = (userId) => {
    const [transactions, setTransactions] = useState([]);
   
    useEffect(() => {
        if (!userId || !db) return;
        const q = query(collection(db, PUBLIC_COLLECTION_PATH));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const fetched = snapshot.docs.map(doc => {
                const data = doc.data();
                let icon = Zap;
                if (data.type === TRANSACTION_TYPES.INCOME) {
                    icon = CATEGORIES.income.find(c => c.name === data.category)?.icon || Zap;
                } else if (data.type === TRANSACTION_TYPES.EXPENSE) {
                    const categoryObj = CATEGORIES.expense[data.category];
                    if (data.subcategory && categoryObj?.subcategories) {
                        icon = categoryObj.subcategories.find(sc => sc.name === data.subcategory)?.icon || categoryObj.icon || House;
                    } else {
 icon = categoryObj?.icon || House;
                    }
                }
                return { id: doc.id, ...data, categoryIcon: icon };
            }).sort((a, b) => (b.timestamp?.seconds || 0) - (a.timestamp?.seconds || 0));
            setTransactions(fetched);
        }, (error) => console.error("Snapshot Error:", error));
        return () => unsubscribe();
    }, [userId]);


    const addTransaction = useCallback(async (data) => {
        if (!userId || !db) return;
        try { await addDoc(collection(db, PUBLIC_COLLECTION_PATH), { ...data, userId, timestamp: serverTimestamp() }); }
        catch (error) { console.error("Add Doc Error:", error); }
    }, [userId]);


    const removeTransaction = useCallback(async (id) => {
        if (!userId || !db) return;
        try { await deleteDoc(doc(db, PUBLIC_COLLECTION_PATH, id)); }
        catch (error) { console.error("Delete Doc Error:", error); }
    }, [userId]);


    return { transactions, addTransaction, removeTransaction };
};


// --- UI Components ---
const SummaryCard = React.memo(({ title, value, icon: Icon, color, delay }) => (
    <div style={{animationDelay: `${delay * 100}ms`}} className={`anim-slide-in relative p-5 rounded-2xl glass-morphism card-interactive`}>
        <div className="flex justify-between items-center text-slate-500 dark:text-slate-400"> <h3 className="font-medium">{title}</h3> <Icon size={20} className="w-5 h-5"/> </div>
        <p className={`text-3xl font-bold mt-2 tracking-tight ${color}`}>{formatCurrency(value)}</p>
    </div>
));


// This is a new component specifically for the smooth "blinder" animation
const AnimateHeight = ({ isVisible, children, delay = 0 }) => {
    return (
        <div
 className="grid-reveal"
            style={{
                gridTemplateRows: isVisible ? '1fr' : '0fr',
            }}
        >
            <div className="grid-reveal-content" style={{ transitionDelay: isVisible ? '0.15s' : '0s' }}>
                {children}
            </div>
        </div>
    );
};


const TransactionForm = React.memo(({ onAddTransaction, userId }) => {
    const [form, setForm] = useState(INITIAL_FORM_STATE);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const isIncome = form.type === TRANSACTION_TYPES.INCOME;
   
    const handleInputChange = useCallback((e) => setForm(p => ({ ...p, [e.target.name]: e.target.value })), []);
   
    const handleTypeChange = useCallback((type) => {
        if (type === TRANSACTION_TYPES.INCOME) {
            setForm(p => ({ ...p, type, category: CATEGORIES.income[0].name, subcategory: '', description: '' }));
        } else {
            const firstCategory = Object.keys(CATEGORIES.expense)[0];
            const firstSubcategory = CATEGORIES.expense[firstCategory].subcategories[0]?.name || '';
            setForm(p => ({ ...p, type, category: firstCategory, subcategory: firstSubcategory, description: '' }));
        }
    }, []);


    const handleCategoryChange = useCallback((newCategory) => {
        if(isIncome){
            setForm(p => ({ ...p, category: newCategory }));
        } else {
            const subcategories = CATEGORIES.expense[newCategory]?.subcategories || [];
            const newSubcategory = subcategories[0]?.name || '';
            setForm(p => ({ ...p, category: newCategory, subcategory: newSubcategory }));
  }
    }, [isIncome]);
   
    const handleSubcategoryChange = useCallback((newSubcategory) => {
        setForm(p => ({ ...p, subcategory: newSubcategory }));
    }, []);


    const handleSubmit = useCallback(async (e) => {
        e.preventDefault();
        const amountNum = parseFloat(form.amount);
        if (isSubmitting || !userId || isNaN(amountNum) || amountNum <= 0) return;
        setIsSubmitting(true);
        const transactionData = { ...form, amount: amountNum };
        if (isIncome || !CATEGORIES.expense[form.category] || CATEGORIES.expense[form.category].subcategories.length === 0) {
            transactionData.subcategory = '';
        }
        await onAddTransaction(transactionData);
        setForm(INITIAL_FORM_STATE);
        setIsSubmitting(false);
    }, [form, isIncome, onAddTransaction, userId, isSubmitting]);


    const typeColor = isIncome ? 'emerald' : 'rose';
    const currentExpenseCategory = CATEGORIES.expense[form.category];


    const buttonClasses = useCallback((isActive) =>
        `p-2 flex flex-col items-center justify-center rounded-lg transition-all border button-interactive ${
        isActive
            ? `bg-${typeColor}-500/10 dark:bg-${typeColor}-500/20 border-${typeColor}-500 text-${typeColor}-600 dark:text-${typeColor}-400`
            : 'bg-slate-100 dark:bg-black/20 border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-white/5'
        }`, [typeColor]);


    return (
        <div className="relative">
             <form onSubmit={handleSubmit} className="relative p-6 glass-morphism rounded-2xl shadow-2xl overflow-hidden">
                <div className="flex justify-center mb-6">
                    <div className="relative bg-slate-200 dark:bg-black/20 p-1 rounded-full flex w-64">
 <div className={`absolute top-1 bottom-1 left-1 w-1/2 rounded-full transition-transform duration-500 ease-in-out ${isIncome ? 'translate-x-full bg-emerald-500' : 'translate-x-0 bg-rose-500'}`}></div>
                       <button type="button" onClick={() => handleTypeChange(TRANSACTION_TYPES.EXPENSE)} className={`relative z-10 w-1/2 px-4 py-1.5 text-sm font-semibold rounded-full transition-colors ${!isIncome ? `text-white` : 'text-slate-500 dark:text-slate-400'}`}>Expense</button>
                        <button type="button" onClick={() => handleTypeChange(TRANSACTION_TYPES.INCOME)} className={`relative z-10 w-1/2 px-4 py-1.5 text-sm font-semibold rounded-full transition-colors ${isIncome ? `text-white` : 'text-slate-500 dark:text-slate-400'}`}>Income</button>
                    </div>
                </div>


                <AnimateHeight isVisible={true} key={`cat-${form.type}`}>
                    <div className="mb-4">
                        <label className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-2 block">Category</label>
                        <div className={`grid gap-2 grid-cols-3`}>
                             {(isIncome ? CATEGORIES.income : Object.entries(CATEGORIES.expense)).map((item, index) => {
                                const [catName, { icon: Icon }] = isIncome ? [item.name, item] : item;
                                return (
                                    <button style={{animationDelay: `${index * 50}ms`}} type="button" key={catName} onClick={() => handleCategoryChange(catName)} className={`anim-fade-in ${buttonClasses(form.category === catName)}`}>
                                        <Icon size={20} className="w-5 h-5 mb-1" />
                                        <span className="text-xs text-center">{catName}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </AnimateHeight>
               
                <AnimateHeight isVisible={!isIncome && currentExpenseCategory?.subcategories.length > 0} key={form.category}>
                    <div className="mb-4">
                        <label className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-2 block">Subcategory</label>
                         <div className="grid grid-cols-4 gap-2">
 {currentExpenseCategory?.subcategories.map(({name, icon: Icon}, index) => (
                                 <button style={{animationDelay: `${index * 50}ms`}} type="button" key={name} onClick={() => handleSubcategoryChange(name)} className={`anim-fade-in ${buttonClasses(form.subcategory === name)}`}>
                                    <Icon size={20} className="w-5 h-5 mb-1" />
                                    <span className="text-xs text-center">{name}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </AnimateHeight>




                <div className="grid grid-cols-2 gap-4 mt-6">
                    <input name="amount" type="number" step="0.01" placeholder="Amount" value={form.amount} onChange={handleInputChange} className="w-full p-3 bg-slate-100 dark:bg-black/20 text-slate-800 dark:text-white rounded-lg border border-slate-300 dark:border-white/10 focus:ring-2 focus:ring-emerald-500 outline-none" required />
                    <input name="date" type="date" value={form.date} onChange={handleInputChange} className="w-full p-3 bg-slate-100 dark:bg-black/20 text-slate-800 dark:text-white rounded-lg border border-slate-300 dark:border-white/10 focus:ring-2 focus:ring-emerald-500 outline-none" required />
                </div>
                 <div className="mt-4 mb-5">
                    <input name="description" type="text" placeholder="Description (Optional)" value={form.description} onChange={handleInputChange} className="w-full p-3 bg-slate-100 dark:bg-black/20 text-slate-800 dark:text-white rounded-lg border border-slate-300 dark:border-white/10 focus:ring-2 focus:ring-emerald-500 outline-none" maxLength={100} />
                </div>
               
                <button type="submit" disabled={isSubmitting} className={`button-interactive w-full font-semibold py-3.5 rounded-xl transition-all flex items-center justify-center ${isIncome ? 'bg-emerald-500 text-white hover:bg-emerald-600 shadow-lg shadow-emerald-500/20' : 'bg-rose-500 text-white hover:bg-rose-600 shadow-lg shadow-rose-500/20'}`}>
                    {isSubmitting ? <Loader2 size={20} className="w-5 h-5 animate-spin" /> : <><Plus size={20} className="w-5 h-5 mr-2"/> Add Transaction</>}
                </button>
            </form>
 </div>
    );
});




const TransactionListItem = React.memo(({ transaction, onRemove, index }) => {
    const { type, category, subcategory, description, date, amount, categoryIcon: Icon } = transaction;
    const isIncome = type === TRANSACTION_TYPES.INCOME;
   
    return (
        <li style={{animationDelay: `${index * 50}ms`}} className="transaction-item mb-2">
            <div className="flex items-center justify-between p-3 glass-morphism rounded-lg card-interactive">
                <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${isIncome ? 'bg-emerald-100 dark:bg-emerald-500/10 text-emerald-500 dark:text-emerald-400' : 'bg-rose-100 dark:bg-rose-500/10 text-rose-500 dark:text-rose-400'}`}>
                       {Icon && <Icon size={20} className="w-5 h-5" />}
                    </div>
                    <div className="min-w-0">
                        <p className="font-semibold text-slate-800 dark:text-slate-200 truncate">{category}</p>
                        {subcategory && <p className="text-sm text-slate-500 dark:text-slate-400 truncate">{subcategory}</p>}
                        {description && <p className="text-xs text-slate-400 dark:text-slate-500 italic truncate">{description}</p>}
                    </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                    <div>
                        <p className={`font-semibold text-right ${isIncome ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-800 dark:text-slate-200'}`}>{`${isIncome ? '+' : '-'}${formatCurrency(amount)}`}</p>
                        <p className="text-xs text-slate-400 dark:text-slate-500 text-right">{formatDate(date)}</p>
                    </div>
                    <button onClick={() => onRemove(transaction.id)} className="button-interactive p-2 text-slate-400 dark:text-slate-500 rounded-full hover:bg-slate-200 dark:hover:bg-white/5 hover:text-slate-600 dark:hover:text-slate-300 transition-colors">
  <X size={16} className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </li>
    );
});


// --- Theme Hook ---
const useTheme = () => {
    const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');


    useEffect(() => {
        const root = window.document.documentElement;
        root.classList.remove(theme === 'dark' ? 'light' : 'dark');
        root.classList.add(theme);
        localStorage.setItem('theme', theme);
    }, [theme]);


    return [theme, setTheme];
};


const Title = React.memo(({text}) => {
    return (
        <h1 className="text-5xl font-bold text-slate-800 dark:text-white font-orbitron tracking-wider gsap-title">
            {text.split(' ').map((word, wordIndex) => (
                <span key={wordIndex} className="inline-block whitespace-nowrap">
                    {word.split('').map((char, charIndex) => (
                        <span key={charIndex} style={{animationDelay: `${(wordIndex * 100 + charIndex * 50)}ms`}} className="gsap-title-char inline-block">{char}</span>
                    ))}
                    {wordIndex < text.split(' ').length - 1 && '\u00A0'}
                </span>
            ))}
        </h1>
    )
});


export default function App() {
    const { userId } = useAuth();
 const { transactions, addTransaction, removeTransaction } = useTransactions(userId);
    const [theme, setTheme] = useTheme();
    const fileInputRef = React.useRef(null);
    const [filterRange, setFilterRange] = useState('all'); // 'all', 'month', 'week', 'custom'
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');


    const filteredTransactions = useMemo(() => {
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());


        if (filterRange === 'all') {
            return transactions;
        }
       
        if (filterRange === 'week') {
            const weekStart = new Date(today);
            weekStart.setDate(today.getDate() - today.getDay()); // Start of Sunday
            return transactions.filter(t => {
                const tDate = new Date(t.date);
                tDate.setHours(0,0,0,0); // Normalize date for comparison
                return tDate >= weekStart;
            });
        }


        if (filterRange === 'month') {
            const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
            return transactions.filter(t => {
                 const tDate = new Date(t.date);
                 tDate.setHours(0,0,0,0); // Normalize date for comparison
                 return tDate >= monthStart;
            });
        }
       
        if (filterRange === 'custom' && startDate && endDate) {
            const start = new Date(startDate);
            start.setHours(0,0,0,0); // Normalize start date
            const end = new Date(endDate);
            end.setHours(23, 59, 59, 999); // Include the entire end day
            return transactions.filter(t => {
                const tDate = new Date(t.date);
 return tDate >= start && tDate <= end;
            });
        }
       
        return transactions; // Default to all if custom range is incomplete
    }, [transactions, filterRange, startDate, endDate]);




    const { totalIncome, totalExpense, netBalance } = useMemo(() => {
        return filteredTransactions.reduce((acc, t) => {
            if (t.type === TRANSACTION_TYPES.INCOME) acc.totalIncome += t.amount;
            else acc.totalExpense += t.amount;
            acc.netBalance = acc.totalIncome - acc.totalExpense;
            return acc;
        }, { totalIncome: 0, totalExpense: 0, netBalance: 0 });
    }, [filteredTransactions]);
   
    const toggleTheme = useCallback(() => {
        setTheme(theme === 'light' ? 'dark' : 'light');
    }, [theme, setTheme]);


    const handleExport = useCallback(() => {
        const headers = ["id", "type", "category", "subcategory", "amount", "date", "description"];
        const csv = filteredTransactions.map(t => [t.id, t.type, t.category, t.subcategory, t.amount, t.date, `"${t.description || ''}"`].join(",")).join("\n");
        const csvContent = "data:text/csv;charset=utf-8," + headers.join(",") + "\n" + csv;
        const link = document.createElement("a");
        let rangeLabel = filterRange;
        if(filterRange === 'custom' && startDate && endDate) {
            rangeLabel = `${startDate}-to-${endDate}`;
        }
        link.setAttribute("href", encodeURI(csvContent));
        link.setAttribute("download", `transactions-${rangeLabel}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }, [filteredTransactions, filterRange, startDate, endDate]);


    const handleFileImport = useCallback((event) => {
        const file = event.target.files[0];
        if (!file) return;
  const reader = new FileReader();
        reader.onload = async (e) => {
            const lines = e.target.result.split('\n').slice(1);
            for (const line of lines) {
                const [id, type, category, subcategory, amount, date, description] = line.split(',');
                if (type && category && amount && date) {
                     await addTransaction({ type, category, subcategory, amount: parseFloat(amount), date, description: description?.replace(/"/g, '') || '' });
                }
            }
        };
        reader.readAsText(file);
    }, [addTransaction]);
   
    // New handler for quick filters
    const handleQuickFilter = useCallback((range) => {
        setFilterRange(range);
        setStartDate(''); // Clear custom dates
        setEndDate('');   // Clear custom dates
    }, []);


    // New handler for custom filter
    const handleCustomFilter = useCallback(() => {
        if(startDate && endDate) {
            setFilterRange('custom');
        }
    }, [startDate, endDate]);
   
    const getHistoryTitle = useMemo(() => {
        if(filterRange === 'custom' && startDate && endDate) {
            return `History (${formatDate(startDate)} - ${formatDate(endDate)})`;
        }
        if(filterRange === 'month') return 'History (This Month)';
        if(filterRange === 'week') return 'History (This Week)';
        return 'History (All Time)';
    }, [filterRange, startDate, endDate]);


    return (
        <div className="app-container min-h-screen font-sans text-slate-600 dark:text-slate-300 relative overflow-hidden transition-colors duration-500 p-4 sm:p-6 md:p-8">
             <div className="animated-bg">
 <div className="blob1"></div>
                <div className="blob2"></div>
                <div className="blob3"></div>
             </div>
             <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@700&display=swap');
                .font-orbitron { font-family: 'Orbitron', sans-serif; }


                /* Animated Gradient Background */
                .app-container {
                    background-color: #f8fafc; /* Light mode solid */
                }
                .dark .app-container {
                    background-color: #0d1117; /* Dark mode solid */
                }
                .animated-bg {
                    position: absolute;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    overflow: hidden;
                    z-index: 0;
                }
                .animated-bg div {
                    position: absolute;
                    border-radius: 50%;
                    filter: blur(80px);
                    opacity: 0.15;
                }
                .dark .animated-bg div {
                    opacity: 0.1;
                }
                .blob1 {
                    width: 400px;
                    height: 400px;
                    top: -150px;
                    left: -150px;
                    background-color: #34d399; /* emerald */
                    animation: blob-move 20s infinite alternate;
                }
                .blob2 {
 width: 500px;
                    height: 500px;
                    top: 50%;
                    left: 50%;
                    background-color: #ec4899; /* rose */
                    animation: blob-move 25s infinite alternate-reverse;
                }
                .blob3 {
                    width: 300px;
                    height: 300px;
                    bottom: -100px;
                    right: -100px;
                    background-color: #3b82f6; /* blue */
                    animation: blob-move 15s infinite alternate;
                }


                @keyframes blob-move {
                    from { transform: translate(0, 0) scale(1); }
                    to { transform: translate(100px, 50px) scale(1.2); }
                }


                /* Glass Morphism Base Styles */
                .glass-morphism {
                    background-color: rgba(255, 255, 255, 0.4); /* Light mode base */
                    backdrop-filter: blur(10px);
                    -webkit-backdrop-filter: blur(10px); /* Safari support */
                    border: 1px solid rgba(255, 255, 255, 0.6);
                    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
                    transition: background-color 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;
                }
                .dark .glass-morphism {
                    background-color: rgba(20, 20, 20, 0.2); /* Dark mode base */
                    backdrop-filter: blur(10px);
                    -webkit-backdrop-filter: blur(10px); /* Safari support */
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
                }


                @keyframes slideInUp {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
}
                 @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                /* New "Blinder" Reveal Animation */
                .grid-reveal {
                    display: grid;
                    grid-template-rows: 0fr;
                    transition: grid-template-rows 0.5s cubic-bezier(0.25, 0.1, 0.25, 1);
                }
                .grid-reveal-content {
                    overflow: hidden;
                    transition: opacity 0.3s ease-in-out, transform 0.3s ease-in-out;
                    opacity: 0;
                    transform: translateY(-10px);
                }
                .grid-reveal[style*="grid-template-rows: 1fr"] .grid-reveal-content {
                    opacity: 1;
                    transform: translateY(0);
                }


                .gsap-title-char, .gsap-subtitle, .summary-card, .gsap-form, .gsap-history {
                    opacity: 0;
                    animation: slideInUp 0.7s ease-out forwards;
                }
                .transaction-item {
                     opacity: 0;
                    animation: slideInUp 0.5s ease-out forwards;
                }
                .anim-reveal {
                    /* This class is now for the container */
                }
                .anim-fade-in {
                     opacity: 0;
                    animation: fadeIn 0.5s 0.2s ease-out forwards; /* Fades in after blind opens */
                }
                 .button-interactive, .card-interactive {
 transition: transform 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94), box-shadow 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94);
                }
                .button-interactive:hover, .card-interactive:hover {
                    transform: scale(1.03) translateY(-2px);
                }
                .dark .button-interactive:hover, .dark .card-interactive:hover {
                    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
                }
                .button-interactive:active, .card-interactive:active {
                    transform: scale(0.98);
                }
             `}</style>


            <button onClick={toggleTheme} className="button-interactive fixed top-4 right-4 sm:top-6 sm:right-6 z-50 p-2 rounded-full glass-morphism" title="Toggle Theme">
                {theme === 'dark' ? <Sun className="w-6 h-6" /> : <Moon className="w-6 h-6" />}
            </button>
           
            <main className="max-w-4xl mx-auto relative z-10">
                <header className="text-center py-8 mb-4">
                    <div className="flex justify-center items-center relative">
                        <div className="absolute left-0 top-1/2 -translate-y-1/2 flex gap-2">
                           <input type="file" ref={fileInputRef} onChange={handleFileImport} className="hidden" accept=".csv" />
                           <button onClick={() => fileInputRef.current.click()} className="button-interactive p-2 rounded-full bg-white/20 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-white/50 dark:hover:bg-white/10 transition-colors glass-morphism" title="Import CSV"><Upload className="w-5 h-5"/></button>
                           <button onClick={handleExport} className="button-interactive p-2 rounded-full bg-white/20 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-white/50 dark:hover:bg-white/10 transition-colors glass-morphism" title="Export CSV"><Download className="w-5 h-5"/></button>
                        </div>
                        <Title text="Expense Tracker"/>
                    </div>
 <p style={{animationDelay: '500ms'}} className="text-emerald-600 dark:text-emerald-400 mt-2 gsap-subtitle">Your Personal Expense Command Center</p>
                </header>


                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <SummaryCard title="Total Income" value={totalIncome} icon={ArrowUpRight} color="text-emerald-500 dark:text-emerald-400" delay={7} />
                    <SummaryCard title="Total Expenses" value={totalExpense} icon={ArrowDownLeft} color="text-rose-500 dark:text-rose-400" delay={8} />
                    <SummaryCard title="Net Balance" value={netBalance} icon={Wallet} color="text-slate-800 dark:text-slate-200" delay={9} />
                </div>
               
                <div style={{animationDelay: '1000ms'}} className="gsap-form">
                    <TransactionForm onAddTransaction={addTransaction} userId={userId} />
                </div>
               
                <div style={{animationDelay: '1100ms'}} className="mt-8 gsap-history">
                    <h2 className="text-xl font-semibold text-slate-800 dark:text-white mb-4">{getHistoryTitle}</h2>


                    <div className="mb-4 glass-morphism rounded-2xl p-4">
                        <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
                            <div className="flex gap-2">
                                <button onClick={() => handleQuickFilter('all')} className={`button-interactive px-3 py-1.5 text-sm rounded-full ${filterRange === 'all' ? 'bg-blue-500 text-white' : 'bg-slate-200 dark:bg-white/5 text-slate-600 dark:text-slate-300'}`}>All Time</button>
                                <button onClick={() => handleQuickFilter('month')} className={`button-interactive px-3 py-1.5 text-sm rounded-full ${filterRange === 'month' ? 'bg-blue-500 text-white' : 'bg-slate-200 dark:bg-white/5 text-slate-600 dark:text-slate-300'}`}>This Month</button>
                                <button onClick={() => handleQuickFilter('week')} className={`button-interactive px-3 py-1.5 text-sm rounded-full ${filterRange === 'week' ? 'bg-blue-500 text-white' : 'bg-slate-200 dark:bg-white/5 text-slate-600 dark:text-slate-300'}`}>This Week</button>
                            </div>
                            <div className="flex items-center gap-2">
 <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full p-1.5 text-sm bg-slate-100 dark:bg-black/20 text-slate-800 dark:text-white rounded-lg border border-slate-300 dark:border-white/10 focus:ring-2 focus:ring-emerald-500 outline-none" />
                                 <span className="dark:text-slate-400">to</span>
                                 <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-full p-1.5 text-sm bg-slate-100 dark:bg-black/20 text-slate-800 dark:text-white rounded-lg border border-slate-300 dark:border-white/10 focus:ring-2 focus:ring-emerald-500 outline-none" />
                                <button onClick={handleCustomFilter} className="button-interactive px-3 py-1.5 text-sm rounded-full bg-blue-500 text-white" disabled={!startDate || !endDate}>Filter</button>
                            </div>
                        </div>
                    </div>


                    {filteredTransactions.length > 0 ? (
                        <ul className="space-y-3">
                            {filteredTransactions.map((t, i) => <TransactionListItem key={t.id} transaction={t} onRemove={removeTransaction} index={i} />)}
                        </ul>
                     ) : (
                        <div className="text-center py-10 px-4 glass-morphism rounded-lg">
                            <p className="text-slate-500 dark:text-slate-400">No transactions recorded yet.</p>
                            <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">Add your first transaction above. The list will appear here.</p>
                        </div>
                     )}
                </div>
               
                <footer className="text-center mt-12 py-4">
                     <p className="text-sm text-slate-400 dark:text-slate-500">FinTrack Ledger</p>
                </footer>
            </main>
        </div>
    );
}



