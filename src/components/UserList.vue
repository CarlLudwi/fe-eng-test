<template>
  <div class="user-list">
    <div v-if="paginatedUsers.length === 0" class="empty">No users yet.</div>

    <vs-table v-else>
      <template #thead>
        <vs-tr>
          <vs-th></vs-th>
          <vs-th>Name</vs-th>
          <vs-th>Date of Birth</vs-th>
          <vs-th>Gender</vs-th>
          <vs-th>Created</vs-th>
          <vs-th>Actions</vs-th>
        </vs-tr>
      </template>
      <template #tbody>
        <vs-tr v-for="user in paginatedUsers" :key="user.id">
          <vs-td>
            <div class="profile-picture-cell">
              <img 
                v-if="user.profilePicture" 
                :src="user.profilePicture" 
                :alt="user.name"
                class="user-avatar"
              />
              <div v-else class="avatar-placeholder">
                {{ user.name?.charAt(0)?.toUpperCase() || '?' }}
              </div>
            </div>
          </vs-td>
          <vs-td>
            <strong>{{ user.name }}</strong>
            <div>{{ user.email }}</div>
          </vs-td>
          <vs-td>
            {{ formatDate(user.dob) }}
          </vs-td>
          <vs-td>
            <span class="gender-badge" :class="user.gender">
              {{ user.gender }}
            </span>
          </vs-td>
          <vs-td>
            {{ formatDateTime(user.createdAt) }}
          </vs-td>
          <vs-td>
            <div class="action-buttons">
              <vs-button
                size="small"
                color="primary"
                type="flat"
                @click="$emit('edit', user)"
              >
                Edit
              </vs-button>
              <vs-button
                size="small"
                color="danger"
                type="border"
                @click="$emit('delete', user.id)"
              >
                Delete
              </vs-button>
            </div>
          </vs-td>
        </vs-tr>
      </template>
      <template #footer>
        <vs-pagination
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :total="totalUsers"
          :page-size="pageSize"
          @size-change="handleSizeChange"
          :page-sizes="[3, 5, 10, 20, 50]"
        />
        <div class="pagination-info">
          Showing {{ Math.min((page - 1) * pageSize + 1, totalUsers) }}-{{ Math.min(page * pageSize, totalUsers) }} of {{ totalUsers }} users
        </div>
      </template>
    </vs-table>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, computed, watch } from "vue";
import { useUserStore } from "../stores/userStore";

export default defineComponent({
  name: "UserList",
  emits: ["edit", "delete"],
  setup() {
    const page = ref(1);
    const pageSize = ref(10);
    const userStore = useUserStore()

    const formatDate = (dateString: string) => {
      const date = new Date(dateString);
      return date.toLocaleDateString();
    };

    const formatDateTime = (dateString: string) => {
      const date = new Date(dateString);
      return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    };

    const paginatedUsers = computed(() => {
      const start = (page.value - 1) * pageSize.value;
      const end = start + pageSize.value;
      return userStore.users.slice(start, end);
    });

    const totalUsers = computed(() => userStore.users.length);

    const handleSizeChange = (size: number) => {
      pageSize.value = size;
      page.value = 1;
    };

    watch(totalUsers, (newTotal) => {
      const totalPages = Math.ceil(newTotal / pageSize.value);
      if (page.value > totalPages && totalPages > 0) {
        page.value = totalPages;
      } else if (totalPages === 0) {
        page.value = 1;
      }
    });

    return {
      page,
      pageSize,
      paginatedUsers,
      totalUsers,
      formatDate,
      formatDateTime,
      handleSizeChange,
    };
  },
});
</script>

<style scoped>
.user-list {
  color: #000;
}

.action-buttons {
  display: flex;
  gap: 8px;
}

.pagination-info {
  text-align: center;
  color: #6c757d;
  font-size: 0.875rem;
  margin-top: 8px;
  padding: 8px 0;
}

.gender-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 16px;
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: capitalize;
}

.gender-badge.male {
  background-color: #e3f2fd;
  color: #1976d2;
}

.gender-badge.female {
  background-color: #fce4ec;
  color: #c2185b;
}

.gender-badge.other {
  background-color: #f3e5f5;
  color: #7b1fa2;
}

.empty {
  text-align: center;
  color: #6c757d;
  padding: 2rem;
  background: white;
  border-radius: 8px;
}

.profile-picture-cell {
  display: flex;
  justify-content: center;
  align-items: center;
}

.user-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #fff;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.avatar-placeholder {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(45deg, #667eea 0%, #764ba2 100%);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 16px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

@media (max-width: 768px) {
  .action-buttons {
    flex-direction: column;
    gap: 4px;
  }
}
</style>
