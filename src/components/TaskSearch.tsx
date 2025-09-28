import React from "react";
import { observer } from "mobx-react-lite";
import { TaskStore } from "../stores/TaskStore";
import styles from "../styles/App.module.scss";

interface TaskSearchProps {
  store: TaskStore;
}

const TaskSearch: React.FC<TaskSearchProps> = observer(({ store }) => {
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    store.setSearchQuery(e.target.value);
  };

  return (
    <div className={styles.searchContainer}>
      <input
        type="text"
        placeholder="Поиск задач..."
        value={store.searchQuery}
        onChange={handleSearchChange}
        className={styles.searchInput}
      />
    </div>
  );
});

export default TaskSearch;
