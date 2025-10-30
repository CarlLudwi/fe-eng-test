<template>
  <div class="user-form pb-2">
    <form @submit.prevent="submit">
      <div class="field pb-2">
        <vsInput
          style="width: 100%"
          v-model="name.value.value"
          placeholder="Full Name"
          :danger="!!name.errorMessage"
          :danger-text="name.errorMessage || ''"
          label="Full Name"
          label-float
        />
      </div>

      <div class="field pb-2">
        <vsInput
          style="width: 100%"
          v-model="email.value.value"
          placeholder="Email"
          type="email"
          :danger="!!email.errorMessage"
          :danger-text="email.errorMessage || ''"
          label="Email"
          label-float
        />
      </div>

      <div class="field pb-2">
        <vsInput
          style="width: 100%"
          v-model="dob.value.value"
          type="date"
          :danger="!!dob.errorMessage"
          :danger-text="dob.errorMessage || ''"
          label="DOB"
        />
      </div>

      <div class="field pb-2">
        <div class="radio-group d-flex ga-4">
          <vs-radio
            color="dark"
            v-model="gender.value.value"
            value="male"
            name="gender"
          >
            Male
          </vs-radio>
          <vs-radio
            color="dark"
            v-model="gender.value.value"
            value="female"
            name="gender"
          >
            Female
          </vs-radio>
        </div>
        <small v-if="gender.errorMessage" class="error-msg d-block mt-1">{{
          gender.errorMessage
        }}</small>
      </div>

      <div class="field pb-2">
        <label class="profile-picture-label mb-2 d-block">Profile Picture</label>
        <div class="profile-picture-upload">
          <div v-if="profilePicturePreview" class="profile-preview mb-2">
            <img :src="profilePicturePreview" alt="Profile Preview" class="preview-image" />
            <vs-button 
              color="danger" 
              type="flat" 
              size="small" 
              @click="removeProfilePicture"
              class="remove-btn"
              button-type="button"
            >
              Remove
            </vs-button>
          </div>
          <input
            type="file"
            ref="fileInput"
            @change="handleFileUpload"
            @click.stop
            accept="image/*"
            class="file-input"
            style="display: none"
          />
          <vs-button 
            v-if="!profilePicturePreview"
            color="dark" 
            type="border" 
            @click="triggerFileUpload"
            button-type="button"
          >
            Choose Profile Picture
          </vs-button>
        </div>
      </div>

      <div class="actions d-flex ga-3">
        <vs-button
          :disabled="!meta.valid"
          color="dark"
          type="flat"
          button-type="submit"
        >
          {{ isEditing ? "Save Changes" : "Add User" }}
        </vs-button>
        <vs-button
          v-if="isEditing"
          color="dark"
          type="border"
          button-type="button"
          @click="$emit('cancel')"
          >Cancel</vs-button
        >
      </div>
    </form>
  </div>
</template>

<script lang="ts">
import { defineComponent, computed, watch, ref } from "vue";
import { useForm, useField } from "vee-validate";
import * as yup from "yup";
import type { User, Gender } from "../types";
import { useUserStore } from "../stores/userStore";

export default defineComponent({
  name: "UserForm",
  emits: ["save", "cancel"],
  setup(props, { emit }) {
    const schema = yup.object({
      name: yup
        .string()
        .required("Name is required")
        .min(3, "Minimum 3 characters"),
      email: yup
        .string()
        .required("Email is required")
        .email("Invalid email format"),
      dob: yup.string().required("Date of Birth is required"),
      gender: yup.string().required("Gender is required"),
    });

    const { handleSubmit, resetForm, setValues, meta } = useForm({
      validationSchema: schema,
    });
    const name = useField<string>("name");
    const email = useField<string>("email");
    const dob = useField<string>("dob");
    const gender = useField<Gender>("gender");

    const userStore = useUserStore() 

    // Profile picture functionality
    const fileInput = ref<HTMLInputElement>();
    const profilePicturePreview = ref<string>('');

    const isEditing = computed(() => !!userStore.editingUser);

    watch(
      () => userStore.editingUser,
      (val) => {
        if (val) {
          setValues({
            name: val.name || '',
            email: val.email || '',
            dob: val.dob || '',
            gender: val.gender || ''
          });
          profilePicturePreview.value = val.profilePicture || '';
        } else {
          resetForm();
          profilePicturePreview.value = '';
        }
      },
      { immediate: true }
    );

    const triggerFileUpload = (event?: Event) => {
      if (event) {
        event.preventDefault();
        event.stopPropagation();
      }
      fileInput.value?.click();
    };

    const handleFileUpload = (event: Event) => {
      event.preventDefault();
      event.stopPropagation();
      
      const target = event.target as HTMLInputElement;
      const file = target.files?.[0];
      
      if (file) {
        if (file.size > 2 * 1024 * 1024) {
          alert('File size must be less than 2MB');
          return;
        }

        if (!file.type.startsWith('image/')) {
          alert('Please select an image file');
          return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
          profilePicturePreview.value = e.target?.result as string;
        };
        reader.readAsDataURL(file);
      }
    };

    const removeProfilePicture = (event?: Event) => {
      if (event) {
        event.preventDefault();
        event.stopPropagation();
      }
      profilePicturePreview.value = '';
      if (fileInput.value) {
        fileInput.value.value = '';
      }
    };

    const onSuccess = (values: any) => {
      const userData = {
        ...values,
        profilePicture: profilePicturePreview.value
      };

      if (isEditing.value && userStore.editingUser?.id) {
        emit("save", {
          id: userStore.editingUser.id,
          ...userData,
          createdAt: userStore.editingUser.createdAt,
          updatedAt: new Date().toISOString(),
        });
      } else {
        emit("save", userData);
      }

      if (!isEditing.value) {
        resetForm();
        profilePicturePreview.value = '';
      }
    };

    const submit = handleSubmit(onSuccess)

    return {
      name,
      email,
      dob,
      gender,
      isEditing,
      handleSubmit,
      submit,
      meta,
      fileInput,
      profilePicturePreview,
      triggerFileUpload,
      handleFileUpload,
      removeProfilePicture,
    };
  },
});
</script>

<style scoped>
.user-form {
  color: #000000;
}
.field {
  margin-bottom: 1.2rem;
}
.radio-group {
  display: flex;
  gap: 1rem;
  margin-top: 0.5rem;
  flex-wrap: wrap;
}
.error-msg {
  color: #ff6b6b;
  font-size: 0.85rem;
}

.profile-picture-label {
  font-weight: 500;
  color: #333;
  font-size: 0.9rem;
}

.profile-picture-upload {
  border: 2px dashed #ddd;
  border-radius: 8px;
  padding: 1rem;
  text-align: center;
}

.profile-preview {
  position: relative;
  display: inline-block;
}

.preview-image {
  width: 100px;
  height: 100px;
  object-fit: cover;
  border-radius: 50%;
  border: 3px solid #fff;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.remove-btn {
  margin-top: 0.5rem;
  margin-left: 0.5rem;
}

.preview img {
  max-width: 100px;
  border-radius: 8px;
  margin-top: 0.5rem;
}
.actions {
  margin-top: 1.2rem;
  display: flex;
  gap: 0.5rem;
}
</style>
