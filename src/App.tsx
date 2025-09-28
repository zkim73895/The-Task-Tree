import React from "react";
import { observer } from "mobx-react-lite";
import { TaskStore } from "./stores/TaskStore";
import TaskTree from "./components/TaskTree";
import TaskDetails from "./components/TaskDetails";
import styles from "./styles/App.module.scss";
import classNames from "classnames";
import { Routes, Route, Navigate, useParams } from "react-router-dom";

const store = new TaskStore();

const ThemeSwitcher: React.FC<{ store: TaskStore }> = ({ store }) => {
  return (
    <button
      className={styles.themeSwitcher}
      onClick={() => store.toggleTheme()}
      title="Переключить тему"
    >
      {store.theme === "light" ? "🌙" : "☀️"}
    </button>
  );
};

const DetailsWrapper: React.FC<{ store: TaskStore }> = observer(({ store }) => {
  const params = useParams<{ id: string }>();
  if (!params.id || !store.tasks.has(params.id)) return <div>Выберите задачу</div>;
  store.setSelectedTask(params.id);
  return <TaskDetails store={store} taskId={params.id} />;
});

const App = observer(() => {
  return (
    <div className={classNames(styles.app, store.theme === "dark" ? styles.dark : styles.light)}>
      <div className={styles.treeContainer}>
        <div className={styles.header}>
          <h2>Задачи</h2>
          <ThemeSwitcher store={store} />
        </div>
        <TaskTree store={store} />
      </div>
      <div className={styles.detailsContainer}>
        <Routes>
          <Route path="/" element={<Navigate to="/task" replace />} />
          <Route path="/task" element={<div>Выберите задачу</div>} />
          <Route path="/task/:id" element={<DetailsWrapper store={store} />} />
          <Route path="*" element={<div>404</div>} />
        </Routes>
      </div>
    </div>
  );
});

export default App;