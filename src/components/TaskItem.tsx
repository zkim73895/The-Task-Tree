import React, { useState } from "react";
import { observer } from "mobx-react-lite";
import { TaskStore } from "../stores/TaskStore";
import { useNavigate } from "react-router-dom";
import styles from "../styles/TaskItem.module.scss";

interface TaskItemProps {
  taskId: string;
  store: TaskStore;
  level?: number;
}

const TaskItem: React.FC<TaskItemProps> = observer(({ taskId, store, level = 0 }) => {
  const task = store.tasks.get(taskId);
  const navigate = useNavigate();
  if (!task) return null;

  const indentPx = level * 16;

  const [editingTitle, setEditingTitle] = useState(false);
  const [titleValue, setTitleValue] = useState(task.title);

  const toggleCollapse = (e: React.MouseEvent) => {
    e.stopPropagation();
    store.toggleCollapsed(task.id);
  };

  const onCheck = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    if (task.childrenIds.length > 0) {
      // If task has children, use recursive method to mark all children
      store.setTaskCheckedRecursive(task.id, e.target.checked);
    } else {
      // If task has no children, use individual method
      store.setTaskChecked(task.id, e.target.checked);
    }
  };

  const onTitleClick = () => {
    setEditingTitle(true);
    setTitleValue(task.title);
  };

  const saveTitle = () => {
    const trimmed = titleValue.trim() || "Без названия";
    store.updateTask(task.id, { title: trimmed });
    setEditingTitle(false);
  };

  const onTitleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      saveTitle();
    } else if (e.key === "Escape") {
      setTitleValue(task.title);
      setEditingTitle(false);
    }
  };

  const addSubTask = (e: React.MouseEvent) => {
    e.stopPropagation();
    const newTaskId = store.createTask(task.id, "Новая задача");
    store.setSelectedTask(newTaskId);
    navigate(`/task/${newTaskId}`);
    // Ensure the parent task is expanded to show the new sub-task
    if (task.collapsed) {
      store.toggleCollapsed(task.id);
    }
  };

  const deleteTask = (e: React.MouseEvent) => {
    e.stopPropagation();
    store.deleteTask(task.id);
  };

  return (
    <div>
      <div
        className={`${styles.taskRow} ${store.selectedTaskId === task.id ? styles.selected : ""}`}
        style={{ paddingLeft: indentPx }}
      >
        <button
          className={styles.collapseBtn}
          onClick={toggleCollapse}
          aria-label={task.collapsed ? "Развернуть" : "Свернуть"}
        >
          {task.childrenIds.length > 0 ? (
            task.collapsed ? "▶" : "▼"
          ) : (
            <span style={{ width: 12, display: "inline-block" }} />
          )}
        </button>

        {editingTitle ? (
          <input
            className={styles.editTitleInput}
            value={titleValue}
            onChange={e => setTitleValue(e.target.value)}
            onBlur={saveTitle}
            onKeyDown={onTitleKeyDown}
            autoFocus
          />
        ) : (
          <span
            className={styles.title}
            onClick={() => {
              store.setSelectedTask(task.id);
              navigate(`/task/${task.id}`);
            }}
            title="Кликните для просмотра, двойной клик для редактирования"
            onDoubleClick={onTitleClick}
            tabIndex={0}
            onKeyDown={e => {
              if (e.key === "Enter" || e.key === " ") {
                store.setSelectedTask(task.id);
                navigate(`/task/${task.id}`);
              }
            }}
            role="button"
          >
            {task.title}
          </span>
        )}

        <input
          type="checkbox"
          checked={task.checked}
          onChange={onCheck}
          onClick={e => e.stopPropagation()}
          className={styles.checkbox}
          title="Выделить задачу и подзадачи"
        />

        <button className={styles.addBtn} onClick={addSubTask} title="Добавить подзадачу">
          +
        </button>
        <button className={styles.deleteBtn} onClick={deleteTask} title="Удалить задачу">
          🗑
        </button>
      </div>

      {!task.collapsed &&
        task.childrenIds.map(childId => (
          <TaskItem key={childId} taskId={childId} store={store} level={level + 1} />
        ))}
    </div>
  );
});

export default TaskItem;