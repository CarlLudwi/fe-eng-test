<template>
  <div id="app" class="app-container">
    <vs-row :gutter="16">
      <!-- Left: Form -->
      <vs-col :lg="4" :md="4" :sm="12" :xs="12">
        <div class="left-panel">
          <div class="panel-header">
            <h2>{{ editingUser ? "Edit User" : "Add User" }}</h2>
          </div>
          <UserForm
            @save="onSaveUser"
            @cancel="cancelEdit"
          />
        </div>
      </vs-col>

      <!-- Right: List -->
      <vs-col :lg="8" :md="8" :sm="12" :xs="12">
        <div class="right-panel">
          <div class="panel-header">
            <h2>User List</h2>
            <vs-button color="dark" @click="exportCSV">Export CSV</vs-button>
          </div>

          <UserList :users="users" @edit="startEdit" @delete="deleteUser" />
        </div>
      </vs-col>
    </vs-row>
  </div>
</template>

<script lang="ts">
import { defineComponent } from "vue";
import UserForm from "./components/UserForm.vue";
import UserList from "./components/UserList.vue";
import type { User } from "./types";
import { exportUsersToCSV } from "./utils/csv";
import { useUserStore } from "./stores/userStore";

export default defineComponent({
  name: "App",
  components: { UserForm, UserList },
  setup() {
    const userStore = useUserStore();

    const onSaveUser = (userData: Partial<User>) => {
      userStore.saveUser(userData);
    };

    const startEdit = (user: User) => {
      userStore.setEditingUser(user);
    };

    const cancelEdit = () => {
      userStore.cancelEdit();
    };

    const deleteUser = (id: string) => {
      userStore.deleteUser(id);
    };

    const exportCSV = () => {
      exportUsersToCSV(userStore.users);
    };

    return {
      users: userStore.users,
      editingUser: userStore.editingUser,
      onSaveUser,
      startEdit,
      cancelEdit,
      deleteUser,
      exportCSV,
    };
  },
});
</script>

<style scoped>
.app-container {
  max-width: 1600px;
  margin: 2rem auto;
  padding: 1rem;
}

.title {
  text-align: center;
  margin-bottom: 1.5rem;
}

/* Left and Right Panels */
.left-panel,
.right-panel {
  background-color: #fff;
  border: 1px solid #eee;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.05);
  height: fit-content;
  margin: 1rem 0;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.panel-header h2 {
  font-size: 1.1rem;
  margin: 0;
}

h2 {
  color: #000000;
}
</style>
