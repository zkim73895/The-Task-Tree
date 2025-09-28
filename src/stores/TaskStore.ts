import { makeAutoObservable, reaction } from "mobx";

export interface Task {
  id: string;
  title: string;
  text: string;
  parentId: string | null;
  childrenIds: string[];
  checked: boolean;
  collapsed: boolean;
}

export type Theme = "light" | "dark";

export class TaskStore {
  tasks: Map<string, Task> = new Map();
  selectedTaskId: string | null = null;
  theme: Theme = "light";

  constructor() {
    makeAutoObservable(this);

    this.loadFromLocalStorage();

    reaction(
      () => this.serialize(),
      json => {
        localStorage.setItem("taskTree", json);
      }
    );

    reaction(
      () => this.theme,
      t => localStorage.setItem("theme", t)
    );
  }

  // Смена темы
  toggleTheme() {
    this.theme = this.theme === "light" ? "dark" : "light";
  }

  initializeSample() {
    if (this.tasks.size === 0) {
      const t1 = this.createTask(null, "Задача 1", "");
      this.createTask(t1, "Задача 1.1", "");
      this.createTask(t1, "Задача 1.2", "");
      this.createTask(t1, "Задача 1.3", "Текст");
      this.createTask(null, "Задача 2", "");
      this.createTask(null, "Задача 3", "");
      this.createTask(null, "Задача 4", "");
      this.createTask(null, "Задача 5", "");
    }
  }

  serialize() {
    return JSON.stringify(Array.from(this.tasks.entries()));
  }

  loadFromLocalStorage() {
    const raw = localStorage.getItem("taskTree");
    if (raw) {
      try {
        const arr: [string, Task][] = JSON.parse(raw);
        this.tasks = new Map(arr);
      } catch {
        this.tasks.clear();
      }
    }
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark" || savedTheme === "light") this.theme = savedTheme;
    this.initializeSample();
  }

  createTask(parentId: string | null, title: string, text: string = ""): string {
    const id = crypto.randomUUID();
    const newTask: Task = {
      id,
      parentId,
      title,
      text,
      childrenIds: [],
      checked: false,
      collapsed: true,
    };
    this.tasks.set(id, newTask);
    if (parentId) {
      const parent = this.tasks.get(parentId);
      if (parent) {
        parent.childrenIds.push(id);
      }
    }
    return id;
  }

  deleteTask(id: string) {
    const task = this.tasks.get(id);
    if (!task) return;

    task.childrenIds.forEach(childId => this.deleteTask(childId));

    if (task.parentId) {
      const parent = this.tasks.get(task.parentId);
      if (parent) {
        parent.childrenIds = parent.childrenIds.filter(cid => cid !== id);
      }
    }

    this.tasks.delete(id);

    if (this.selectedTaskId === id) this.selectedTaskId = null;
  }

  setSelectedTask(id: string | null) {
    this.selectedTaskId = id;
  }

  toggleCollapsed(id: string) {
    const task = this.tasks.get(id);
    if (task) {
      task.collapsed = !task.collapsed;
    }
  }

  updateTask(id: string, data: { title?: string; text?: string }) {
    const task = this.tasks.get(id);
    if (task) {
      if (typeof data.title === "string") task.title = data.title;
      if (typeof data.text === "string") task.text = data.text;
    }
  }

  setTaskChecked(id: string, checked: boolean) {
    const task = this.tasks.get(id);
    if (!task) return;
    task.checked = checked; // Only update the specific task's checked state
    this.updateParentCheckedState(task.parentId); // Update parent state based on children
  }

  setTaskCheckedRecursive(id: string, checked: boolean) {
    const task = this.tasks.get(id);
    if (!task) return;
    this.setCheckedRecursive(id, checked);
    this.updateParentCheckedState(task.parentId);
  }

  private setCheckedRecursive(id: string, checked: boolean) {
    const task = this.tasks.get(id);
    if (!task) return;
    task.checked = checked;
    task.childrenIds.forEach(childId => this.setCheckedRecursive(childId, checked));
  }


  private updateParentCheckedState(parentId: string | null) {
    if (!parentId) return;
    const parent = this.tasks.get(parentId);
    if (!parent) return;
    const allChecked = parent.childrenIds.every(cid => {
      const child = this.tasks.get(cid);
      return child ? child.checked : false;
    });

    if (parent.checked !== allChecked) {
      parent.checked = allChecked;
      this.updateParentCheckedState(parent.parentId);
    }
  }

  // Search functionality
  searchQuery: string = "";

  setSearchQuery(query: string) {
    this.searchQuery = query.toLowerCase().trim();
  }

  get filteredTasks(): Task[] {
    if (!this.searchQuery) {
      return Array.from(this.tasks.values()).filter(t => t.parentId === null);
    }

    // Filter tasks that match the search query (case insensitive)
    const matchingTasks = Array.from(this.tasks.values()).filter(task =>
      task.title.toLowerCase().includes(this.searchQuery)
    );

    // Get all parent tasks to maintain hierarchy
    const resultTasks = new Set<Task>();
    
    matchingTasks.forEach(task => {
      // Add the matching task
      resultTasks.add(task);
      
      // Add all its parents to maintain hierarchy
      let current = task;
      while (current.parentId) {
        const parent = this.tasks.get(current.parentId);
        if (parent) {
          resultTasks.add(parent);
          current = parent;
        } else {
          break;
        }
      }
      
      // Add all children of matching tasks
      const addChildren = (taskId: string) => {
        const task = this.tasks.get(taskId);
        if (task) {
          resultTasks.add(task);
          task.childrenIds.forEach(addChildren);
        }
      };
      task.childrenIds.forEach(addChildren);
    });

    return Array.from(resultTasks);
  }

  get hasSearchResults(): boolean {
    return this.searchQuery.length > 0;
  }

  clearSearch() {
    this.searchQuery = "";
  }
}