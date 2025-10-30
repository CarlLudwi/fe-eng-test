<template>
  <div id="app" class="app-container">
    <vs-row :gutter="16">
      <!-- Left: Form -->
      <vs-col :lg="4" :md="4" :sm="12" :xs="12">
        <div class="left-panel">
          <div class="panel-header">
            <h2>{{ userStore.editingUser ? "Edit User" : "Add User" }}</h2>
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
            <div class="header-actions">
              <vs-button color="dark" @click="exportCSV">Export CSV</vs-button>
              <div class="view-toggle">
                <vs-button
                  color="dark"
                  :type="userStore.viewMode === 'table' ? 'flat' : 'border'"
                  @click="() => { userStore.viewMode = 'table' }"
                >
                  <v-icon
                    icon="mdi-view-list"
                  ></v-icon>
                </vs-button>
                <vs-button
                  color="dark"
                  :type="userStore.viewMode === 'grid' ? 'flat' : 'border'"
                  @click="() => { userStore.viewMode = 'grid' }"
                >
                  <v-icon
                    icon="mdi-view-grid"
                  ></v-icon>
                </vs-button>
              </div>
            </div>
          </div>

          <div v-if="loading" class="loading-container">
            <vs-loading type="default" text="Loading users..." />
          </div>

          <div v-else-if="error" class="error-container">
            <vs-alert color="danger" :title="error">
              <template #icon>
                <v-icon icon="mdi-alert-circle" />
              </template>
              <vs-button 
                color="danger" 
                type="transparent" 
                @click="userStore.loadUsers()"
              >
                Retry
              </vs-button>
            </vs-alert>
          </div>

          <!-- User List -->
          <UserList 
            v-else
            :users="users" 
            @edit="startEdit" 
            @delete="deleteUser" 
          />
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

    userStore.initializeSubscription();

    const onSaveUser = async (userData: Partial<User>) => {
      try {
        await userStore.saveUser(userData);
      } catch (error) {
        console.error('Failed to save user:', error);
      }
    };

    const startEdit = (user: User) => {
      userStore.setEditingUser(user);
    };

    const cancelEdit = () => {
      userStore.cancelEdit();
    };

    const deleteUser = async (id: string) => {
      try {
        await userStore.deleteUser(id);
      } catch (error) {
        console.error('Failed to delete user:', error);
      }
    };

    const exportCSV = () => {
      exportUsersToCSV(userStore.users);
    };

    return {
      users: userStore.users,
      editingUser: userStore.editingUser,
      loading: userStore.loading,
      error: userStore.error,
      userStore,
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

.header-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.view-toggle {
  display: flex;
  gap: 4px;
  border-radius: 6px;
  background: #f8f9fa;
}

.view-toggle .vs-button {
  margin: 0;
  border-radius: 4px;
  min-width: 60px;
}

h2 {
  color: #000000;
}

.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 200px;
}

.error-container {
  margin: 1rem 0;
}

.error-container .vs-alert {
  margin-bottom: 0;
}
</style>
