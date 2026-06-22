export interface Project {
  id: string;
  name: string;
  description: string;
  managerId: string;
  status: 'pending' | 'in_progress' | 'completed' | 'on_hold';
  startDate: string;
  endDate: string;
  progress: number; // calculated based on completed tasks or manually adjustable
  members: string[]; // names or IDs of team members
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string;
  assignee: string; // name or email of the teammate
  priority: 'low' | 'medium' | 'high';
  status: 'todo' | 'in_progress' | 'review' | 'done';
  dueDate: string;
  progress: number; // 0 to 100
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  projectId: string;
  projectName: string;
  userName: string;
  type: 'project_create' | 'task_create' | 'task_status_change' | 'progress_update' | 'member_add';
  description: string;
  timestamp: string;
}

export interface Teammate {
  id: string;
  name: string;
  email: string;
  role: string;
  avatarColor: string; // Tailwind color class e.g., 'bg-blue-500'
}
