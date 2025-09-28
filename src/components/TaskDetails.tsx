import React, { useState, useEffect } from "react";
import { observer } from "mobx-react-lite";
import { TaskStore } from "../stores/TaskStore";
import styles from "../styles/TaskDetails.module.scss";

interface TaskDetailsProps {
  store: TaskStore;
  taskId: string;
}

const TaskDetails: React.FC<TaskDetailsProps> = observer(({ store, taskId }) => {
  const task = store.tasks.get(taskId);

  const [titleValue, setTitleValue] = useState(task?.title || "");
  const [textValue, setTextValue] = useState(task?.text || "");

  useEffect(() => {
    setTitleValue(task?.title || "");
    setTextValue(task?.text || "");
  }, [taskId, task]);

  if (!task) return <div>Задача не найдена</div>;

  const saveTitle = () => {
    const trimmed = titleValue.trim() || "Без названия";
    store.updateTask(task.id, { title: trimmed });
  };

  const saveText = () => {
    store.updateTask(task.id, { text: textValue });
  };

  return (
    <div className={styles.details}>
      <input
        type="text"
        value={titleValue}
        onChange={e => setTitleValue(e.target.value)}
        onBlur={saveTitle}
        className={styles.titleInput}
        placeholder="Заголовок задачи"
      />
      <textarea
        value={textValue}
        onChange={e => setTextValue(e.target.value)}
        onBlur={saveText}
        placeholder="Описание задачи"
        className={styles.textArea}
      />
    </div>
  );
});

export default TaskDetails;