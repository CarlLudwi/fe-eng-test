<template>
  <div class="filters-container" v-if="hasItems">
    <div class="filter-row">
      <div class="filter-group">
        <label>Search:</label>
        <vsInput
          :model-value="searchQuery"
          @update:model-value="$emit('update:searchQuery', $event)"
          placeholder="Search by name or email..."
          style="width: 250px;"
        />
      </div>

      <div class="filter-group">
        <label>Gender:</label>
        <vs-select 
          :model-value="genderFilter" 
          @update:model-value="$emit('update:genderFilter', $event)"
          style="width: 120px;"
        >
          <vs-option value="">All</vs-option>
          <vs-option value="male">Male</vs-option>
          <vs-option value="female">Female</vs-option>
        </vs-select>
      </div>

      <div class="filter-group">
        <label>Sort by:</label>
        <vs-select 
          :model-value="sortField" 
          @update:model-value="$emit('update:sortField', $event)"
          style="width: 150px;"
        >
          <vs-option value="name">Name</vs-option>
          <vs-option value="email">Email</vs-option>
          <vs-option value="dob">Date of Birth</vs-option>
          <vs-option value="gender">Gender</vs-option>
          <vs-option value="createdAt">Join At</vs-option>
          <vs-option value="updatedAt">Updated At</vs-option>
        </vs-select>
      </div>

      <div class="filter-group">
        <vs-button
          :color="sortDirection === 'asc' ? 'dark' : 'transparent'"
          :type="sortDirection === 'asc' ? 'flat' : 'border'"
          @click="$emit('update:sortDirection', 'asc')"
          size="small"
        >
          ↑ ASC
        </vs-button>
        <vs-button
          :color="sortDirection === 'desc' ? 'dark' : 'transparent'"
          :type="sortDirection === 'desc' ? 'flat' : 'border'"
          @click="$emit('update:sortDirection', 'desc')"
          size="small"
        >
          ↓ DESC
        </vs-button>
      </div>

      <div class="filter-group">
        <vs-button color="danger" type="border" @click="$emit('clearFilters')">
          <v-icon
            icon="mdi-delete"
          ></v-icon>
        </vs-button>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from "vue";

export default defineComponent({
  name: "ListFilter",
  props: {
    hasItems: {
      type: Boolean,
      default: false
    },
    searchQuery: {
      type: String,
      default: ''
    },
    genderFilter: {
      type: String,
      default: ''
    },
    sortField: {
      type: String,
      default: 'name'
    },
    sortDirection: {
      type: String as () => 'asc' | 'desc',
      default: 'asc'
    }
  },
  emits: [
    'update:searchQuery',
    'update:genderFilter', 
    'update:sortField',
    'update:sortDirection',
    'clearFilters'
  ]
});
</script>

<style scoped>
.filters-container {
  background: white;
  border-radius: 8px;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  border: 1px solid #e0e0e0;
}

.filter-row {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  align-items: end;
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.filter-group label {
  font-weight: 500;
  color: #333;
  font-size: 0.875rem;
}
</style>