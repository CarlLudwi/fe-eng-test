<template>
  <div class="user-list">
    <!-- Filter and Sort Controls -->
    <ListFilter
      :has-items="userStore.users.length > 0"
      v-model:search-query="searchQuery"
      v-model:gender-filter="genderFilter"
      v-model:sort-field="sortField"
      v-model:sort-direction="sortDirection"
      @clear-filters="clearFilters"
    />

    <div v-if="filteredAndSortedUsers.length === 0 && userStore.users.length > 0" class="empty">
      No users found matching your filters.
    </div>
    <div v-else-if="userStore.users.length === 0" class="empty">No users yet.</div>

    <!-- Table View -->
    <vs-table v-else-if="userStore.viewMode === 'table'">
      <template #thead>
        <vs-tr>
          <vs-th></vs-th>
          <vs-th>Name</vs-th>
          <vs-th>Date of Birth</vs-th> 
          <vs-th>Gender</vs-th>
          <vs-th>Created</vs-th>
          <vs-th>Updated</vs-th>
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
            {{ formatDateTime(user.updatedAt) }}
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

    <!-- Grid View -->
    <div v-else-if="userStore.viewMode === 'grid'" class="grid-container">
      <div class="user-grid">
        <div v-for="user in paginatedUsers" :key="user.id">
          <vs-card type="3">
            <template #title>
              <h2 class="text-black">{{ user.name }}</h2>
              <p>{{ user.email }}</p>
            </template>
            <template #img>
              <img 
                v-if="user.profilePicture"
                :src="user.profilePicture" 
                :alt="user.name" 
                style="max-width: 200px; height: 100%; object-fit: cover;"
              />
              <div 
                v-else 
                class="card-avatar-placeholder"
                style="width: 200px; height: 100%; display: flex; align-items: center; justify-content: center;"
              >
                {{ user.name?.charAt(0)?.toUpperCase() || '?' }}
              </div>
            </template>
            <template #text>
              <span class="gender-badge mb-2" :class="user.gender">
                {{ user.gender }}
              </span>
              <div class="mb-1">
                <Strong>Birth Date.</Strong> 
                <p>{{ user.dob }}</p>
              </div>
              <div>
                <Strong>Join Date.</Strong> 
                <p>{{ formatDateTime(user.createdAt) }}</p>
              </div>
              <div>
                <Strong>Updated At.</Strong> 
                <p>{{ formatDateTime(user.createdAt) }}</p>
              </div>
            </template>
            <template #interactions>
              <div class="d-flex">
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
            </template>
          </vs-card>
        </div>
      </div>
      
      <!-- Grid Pagination -->
      <div class="grid-pagination">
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
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, computed, watch } from "vue";
import { useUserStore } from "../stores/userStore";
import ListFilter from "./ListFilter.vue";

export default defineComponent({
  name: "UserList",
  components: {
    ListFilter
  },
  emits: ["edit", "delete"],
  setup() {
    const page = ref(1);
    const pageSize = ref(10);
    const userStore = useUserStore()

    const searchQuery = ref('');
    const genderFilter = ref('');
    const sortField = ref('name');
    const sortDirection = ref<'asc' | 'desc'>('asc');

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

    const filteredAndSortedUsers = computed(() => {
      let filtered = userStore.users;

      if (searchQuery.value) {
        const query = searchQuery.value.toLowerCase();
        filtered = filtered.filter(user => 
          user.name.toLowerCase().includes(query) || 
          user.email.toLowerCase().includes(query)
        );
      }

      if (genderFilter.value) {
        filtered = filtered.filter(user => user.gender === genderFilter.value);
      }

      return filtered.sort((a, b) => {
        let aValue: any = a[sortField.value as keyof typeof a];
        let bValue: any = b[sortField.value as keyof typeof b];

        if (sortField.value === 'dob' || sortField.value === 'createdAt' || sortField.value === 'updatedAt') {
          aValue = new Date(aValue).getTime();
          bValue = new Date(bValue).getTime();
        } else if (typeof aValue === 'string') {
          aValue = aValue.toLowerCase();
          bValue = bValue.toLowerCase();
        }

        if (sortDirection.value === 'asc') {
          return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
        } else {
          return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
        }
      });
    });

    const paginatedUsers = computed(() => {
      const start = (page.value - 1) * pageSize.value;
      const end = start + pageSize.value;
      return filteredAndSortedUsers.value.slice(start, end);
    });

    const totalUsers = computed(() => filteredAndSortedUsers.value.length);

    const handleSizeChange = (size: number) => {
      pageSize.value = size;
      page.value = 1;
    };

    const clearFilters = () => {
      searchQuery.value = '';
      genderFilter.value = '';
      sortField.value = 'name';
      sortDirection.value = 'asc';
      page.value = 1;
    };

    watch([searchQuery, genderFilter, sortField, sortDirection], () => {
      page.value = 1;
    });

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
      viewMode: userStore.viewMode,
      paginatedUsers,
      totalUsers,
      filteredAndSortedUsers,
      searchQuery,
      genderFilter,
      sortField,
      sortDirection,
      formatDate,
      formatDateTime,
      handleSizeChange,
      clearFilters,
      userStore,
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

.card-avatar-placeholder {
  background: linear-gradient(45deg, #667eea 0%, #764ba2 100%);
  color: white;
  font-weight: bold;
  font-size: 48px;
  border-radius: 8px;
}

.grid-container {
  background: white;
  border-radius: 8px;
  padding: 1rem;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.user-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.user-card {
  background: white;
  border: 1px solid #e0e0e0;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.user-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0,0,0,0.15);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
}

.card-actions {
  display: flex;
  gap: 8px;
  flex-direction: column;
}

.user-avatar-large {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid #fff;
  box-shadow: 0 4px 8px rgba(0,0,0,0.15);
}

.avatar-placeholder-large {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: linear-gradient(45deg, #667eea 0%, #764ba2 100%);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 24px;
  box-shadow: 0 4px 8px rgba(0,0,0,0.15);
}

.card-body {
  text-align: left;
}

.user-name {
  margin: 0 0 0.5rem 0;
  font-size: 1.25rem;
  font-weight: 600;
  color: #333;
}

.user-email {
  margin: 0 0 1rem 0;
  color: #666;
  font-size: 0.9rem;
}

.user-details {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem 0;
  border-bottom: 1px solid #f0f0f0;
}

.detail-item:last-child {
  border-bottom: none;
}

.detail-label {
  font-weight: 500;
  color: #555;
  font-size: 0.85rem;
}

.detail-value {
  color: #333;
  font-size: 0.85rem;
}

.grid-pagination {
  border-top: 1px solid #e0e0e0;
  padding-top: 1rem;
  text-align: center;
}

@media (max-width: 768px) {
  .action-buttons {
    flex-direction: column;
    gap: 4px;
  }
  
  .filter-row {
    flex-direction: column;
    align-items: stretch;
    gap: 1rem;
  }
  
  .filter-group {
    width: 100%;
  }
  
  .filter-group vsInput,
  .filter-group vs-select {
    width: 100% !important;
  }
  
  .user-grid {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
  
  .card-header {
    flex-direction: column;
    align-items: center;
    gap: 1rem;
  }
  
  .card-actions {
    flex-direction: row;
    justify-content: center;
  }
  
  .detail-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.25rem;
  }
}
</style>
