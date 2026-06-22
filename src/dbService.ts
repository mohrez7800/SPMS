import { db } from './firebase';
import { 
  collection, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  orderBy, 
  limit, 
  setDoc,
  serverTimestamp
} from 'firebase/firestore';
import { Project, Task, ActivityLog, Teammate } from './types';

// Collections names
const PROJECTS_COLL = 'projects';
const TASKS_COLL = 'tasks';
const ACTIVITY_LOGS_COLL = 'activity_logs';
const TEAMMATES_COLL = 'teammates';

const DEFAULT_TEAMMATES: Teammate[] = [
  { id: 't1', name: 'مریم رضایی', email: 'm.rezaei@company.com', role: 'مدیر پروژه', avatarColor: 'bg-indigo-500' },
  { id: 't2', name: 'علی علوی', email: 'a.alavi@company.com', role: 'توسعه‌دهنده فرانت‌اند', avatarColor: 'bg-sky-500' },
  { id: 't3', name: 'رضا حسینی', email: 'r.hoseini@company.com', role: 'توسعه‌دهنده بک‌اند', avatarColor: 'bg-emerald-500' },
  { id: 't4', name: 'سارا احمدی', email: 's.ahmadi@company.com', role: 'طراح رابط کاربری', avatarColor: 'bg-amber-500' },
  { id: 't5', name: 'محمد امینی', email: 'm.amini@company.com', role: 'مهندس کنترل کیفیت', avatarColor: 'bg-rose-500' }
];

const DEFAULT_PROJECTS: Project[] = [
  {
    id: 'p1',
    name: 'توسعه پلتفرم فروشگاهی رادین',
    description: 'طراحی و پیاده‌سازی نسخه جدید وب‌سایت و اپلیکیشن موبایل فروشگاه به همراه داشبورد مدیریت موجودی.',
    managerId: 't1',
    status: 'in_progress',
    startDate: '1405/01/15',
    endDate: '1405/04/30',
    progress: 45,
    members: ['مریم رضایی', 'علی علوی', 'رضا حسینی', 'سارا احمدی']
  },
  {
    id: 'p2',
    name: 'بازنویسی زیرساخت به معماری Microservices',
    description: 'انتقال معماری یکپارچه قدیمی به میکروسرویس‌های چابک با استفاده از داکر و کوبرنتیز جهت افزایش مقیاس‌پذیری.',
    managerId: 't1',
    status: 'pending',
    startDate: '1405/03/01',
    endDate: '1405/07/15',
    progress: 10,
    members: ['مریم رضایی', 'رضا حسینی']
  },
  {
    id: 'p3',
    name: 'طراحی مجدد هویت بصری و UI/UX پورتال کاربری',
    description: 'بهبود تجربه کاربری پورتال خدمات مشتریان با رویکرد مینیمالیستی و افزایش نرخ تبدیل کاربران.',
    managerId: 't1',
    status: 'completed',
    startDate: '1404/10/01',
    endDate: '1404/12/20',
    progress: 100,
    members: ['مریم رضایی', 'سارا احمدی', 'علی علوی']
  }
];

const DEFAULT_TASKS: Task[] = [
  {
    id: 'tk1',
    projectId: 'p1',
    title: 'طراحی وایرفریم‌های بخش پرداخت',
    description: 'طراحی صفحات سبد خرید، انتخاب شیوه ارسال و درگاه بانکی در ابعاد دسکتاپ و موبایل.',
    assignee: 'سارا احمدی',
    priority: 'high',
    status: 'done',
    dueDate: '1405/02/10',
    progress: 100,
    createdAt: '1405/01/20'
  },
  {
    id: 'tk2',
    projectId: 'p1',
    title: 'پیاده‌سازی صفحه اصلی وب‌سایت با React و Tailwind',
    description: 'پیاده‌سازی بخش بنرها، دسته‌بندی‌ها، اسلایدر محصولات شگفت‌انگیز با رعایت اصول ریسپانسیو.',
    assignee: 'علی علوی',
    priority: 'high',
    status: 'in_progress',
    dueDate: '1405/03/15',
    progress: 60,
    createdAt: '1405/01/25'
  },
  {
    id: 'tk3',
    projectId: 'p1',
    title: 'طراحی طرحواره دیتابیس کاتالوگ محصولات',
    description: 'طراحی جداول و ارتباطات بین محصولات، ویژگی‌ها، دسته‌ها و برندها در پایگاه‌داده PostgreSQL.',
    assignee: 'رضا حسینی',
    priority: 'medium',
    status: 'in_progress',
    dueDate: '1405/03/20',
    progress: 50,
    createdAt: '1405/02/01'
  },
  {
    id: 'tk4',
    projectId: 'p1',
    title: 'پیاده‌سازی وب‌هویسک‌های درگاه پرداخت بانک پاسارگاد',
    description: 'کدنویسی آدرس‌های برگشتی درگاه پرداخت و تایید تراکنش به همراه ثبت در دیتابیس مالی.',
    assignee: 'رضا حسینی',
    priority: 'high',
    status: 'todo',
    dueDate: '1405/04/05',
    progress: 0,
    createdAt: '1405/02/05'
  },
  {
    id: 'tk5',
    projectId: 'p2',
    title: 'بخش‌بندی اولیه دیتابیس یکپارچه',
    description: 'شناسایی مرزهای تراکنش و جدا کردن داده‌های کاربران از داده‌های سفارش تراکنش‌ها.',
    assignee: 'رضا حسینی',
    priority: 'high',
    status: 'todo',
    dueDate: '1405/04/10',
    progress: 10,
    createdAt: '1405/03/01'
  },
  {
    id: 'tk6',
    projectId: 'p3',
    title: 'تست کوررنگی و دسترسی‌پذیری پورتال کاربری',
    description: 'ارزیابی پورتال بر اساس آخرین استانداردهای Web Content Accessibility Guidelines (WCAG).',
    assignee: 'محمد امینی',
    priority: 'medium',
    status: 'done',
    dueDate: '1404/12/15',
    progress: 100,
    createdAt: '1404/11/10'
  }
];

const DEFAULT_LOGS: ActivityLog[] = [
  {
    id: 'l1',
    projectId: 'p1',
    projectName: 'توسعه پلتفرم فروشگاهی رادین',
    userName: 'مریم رضایی',
    type: 'project_create',
    description: 'پروژه جدید توسعه پلتفرم فروشگاهی رادین را ایجاد کرد.',
    timestamp: '1405/01/15 10:30'
  },
  {
    id: 'l2',
    projectId: 'p1',
    projectName: 'توسعه پلتفرم فروشگاهی رادین',
    userName: 'سارا احمدی',
    type: 'task_status_change',
    description: 'وظیفه "طراحی وایرفریم‌های بخش پرداخت" را به وضعیت "انجام شده" تغییر داد.',
    timestamp: '1405/02/10 16:45'
  },
  {
    id: 'l3',
    projectId: 'p1',
    projectName: 'توسعه پلتفرم فروشگاهی رادین',
    userName: 'علی علوی',
    type: 'progress_update',
    description: 'پیشرفت وظیفه "پیاده‌سازی صفحه اصلی وب‌سایت با React" را به ۶۰٪ رساند.',
    timestamp: '1405/02/28 11:20'
  }
];

// Firestore compliance error handler
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    authInfo: {
      userId: null,
      email: null,
      emailVerified: null,
      isAnonymous: null,
      tenantId: null,
      providerInfo: []
    }
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Helper to seed database if completely empty
export async function seedDatabaseIfEmpty() {
  try {
    const projectsSnap = await getDocs(collection(db, PROJECTS_COLL));
    if (projectsSnap.empty) {
      console.log('Database seems empty, seeding default data...');
      
      // Seed Teammates
      for (const t of DEFAULT_TEAMMATES) {
        await setDoc(doc(db, TEAMMATES_COLL, t.id), t);
      }
      
      // Seed Projects
      for (const p of DEFAULT_PROJECTS) {
        await setDoc(doc(db, PROJECTS_COLL, p.id), p);
      }
      
      // Seed Tasks
      for (const tk of DEFAULT_TASKS) {
        await setDoc(doc(db, TASKS_COLL, tk.id), tk);
      }
      
      // Seed Logs
      for (const l of DEFAULT_LOGS) {
        await setDoc(doc(db, ACTIVITY_LOGS_COLL, l.id), l);
      }
      
      console.log('Seeding completed successfully!');
    }
  } catch (error) {
    console.error('Error seeding initial data:', error);
    handleFirestoreError(error, OperationType.WRITE, 'seeding');
  }
}

// ---- PROJECTS ----
export async function getProjects(): Promise<Project[]> {
  try {
    const querySnapshot = await getDocs(collection(db, PROJECTS_COLL));
    const projects: Project[] = [];
    querySnapshot.forEach((doc) => {
      projects.push({ ...doc.data() as Project, id: doc.id });
    });
    return projects;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, PROJECTS_COLL);
  }
}

export async function addProject(project: Omit<Project, 'id'>): Promise<Project> {
  try {
    const docRef = await addDoc(collection(db, PROJECTS_COLL), project);
    const newProject = { ...project, id: docRef.id };
    return newProject;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, PROJECTS_COLL);
  }
}

export async function updateProject(id: string, updates: Partial<Project>): Promise<void> {
  try {
    const docRef = doc(db, PROJECTS_COLL, id);
    await updateDoc(docRef, updates);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${PROJECTS_COLL}/${id}`);
  }
}

export async function deleteProject(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, PROJECTS_COLL, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${PROJECTS_COLL}/${id}`);
  }
}


// ---- TASKS ----
export async function getTasks(): Promise<Task[]> {
  try {
    const querySnapshot = await getDocs(collection(db, TASKS_COLL));
    const tasks: Task[] = [];
    querySnapshot.forEach((doc) => {
      tasks.push({ ...doc.data() as Task, id: doc.id });
    });
    return tasks;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, TASKS_COLL);
  }
}

export async function addTask(task: Omit<Task, 'id'>): Promise<Task> {
  try {
    const docRef = await addDoc(collection(db, TASKS_COLL), task);
    const newTask = { ...task, id: docRef.id };
    return newTask;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, TASKS_COLL);
  }
}

export async function updateTask(id: string, updates: Partial<Task>): Promise<void> {
  try {
    const docRef = doc(db, TASKS_COLL, id);
    await updateDoc(docRef, updates);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${TASKS_COLL}/${id}`);
  }
}

export async function deleteTask(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, TASKS_COLL, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${TASKS_COLL}/${id}`);
  }
}


// ---- TEAMMATES ----
export async function getTeammates(): Promise<Teammate[]> {
  try {
    const querySnapshot = await getDocs(collection(db, TEAMMATES_COLL));
    const teammates: Teammate[] = [];
    querySnapshot.forEach((doc) => {
      teammates.push({ ...doc.data() as Teammate, id: doc.id });
    });
    return teammates;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, TEAMMATES_COLL);
  }
}

export async function addTeammate(teammate: Omit<Teammate, 'id'>): Promise<Teammate> {
  try {
    const docRef = await addDoc(collection(db, TEAMMATES_COLL), teammate);
    return { ...teammate, id: docRef.id };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, TEAMMATES_COLL);
  }
}


// ---- ACTIVITY LOGS ----
export async function getActivityLogs(): Promise<ActivityLog[]> {
  try {
    const querySnapshot = await getDocs(collection(db, ACTIVITY_LOGS_COLL));
    const logs: ActivityLog[] = [];
    querySnapshot.forEach((doc) => {
      logs.push({ ...doc.data() as ActivityLog, id: doc.id });
    });
    
    // Sort logs by timestamp (simple string comparison for Farsi dates, or fallback)
    return logs.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, ACTIVITY_LOGS_COLL);
  }
}

export async function addActivityLog(log: Omit<ActivityLog, 'id'>): Promise<ActivityLog> {
  try {
    const docRef = await addDoc(collection(db, ACTIVITY_LOGS_COLL), log);
    return { ...log, id: docRef.id };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, ACTIVITY_LOGS_COLL);
  }
}
