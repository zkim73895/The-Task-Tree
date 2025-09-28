import React from "react";
import { observer } from "mobx-react-lite";
import { TaskStore } from "../stores/TaskStore";
import TaskItem from "./TaskItem";
import TaskSearch from "./TaskSearch";
import { useNavigate } from "react-router-dom";

interface TaskTreeProps {
  store: TaskStore;
}

const TaskTree: React.FC<TaskTreeProps> = observer(({ store }) => {
  const navigate = useNavigate();
  const tasksToDisplay = store.hasSearchResults ? store.filteredTasks : Array.from(store.tasks.values()).filter(t => t.parentId === null);

  const addRootTask = () => {
    const newTaskId = store.createTask(null, "Новая задача");
    store.setSelectedTask(newTaskId);
    navigate(`/task/${newTaskId}`);
  };

  return (
    <div>
      <TaskSearch store={store} />
      <button 
        onClick={addRootTask}
        style={{
          marginBottom: '16px',
          padding: '8px 16px',
          backgroundColor: '#4CAF50',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer'
        }}
        title="Добавить новую задачу"
      >
        + Добавить задачу
      </button>
      {tasksToDisplay.map(task => (
        <TaskItem key={task.id} taskId={task.id} store={store} />
      ))}
    </div>
  );
});

export default TaskTree;
