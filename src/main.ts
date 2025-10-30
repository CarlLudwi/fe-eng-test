import { createApp } from "vue";
// @ts-ignore
import App from "./App.vue";

import Vuesax from 'vuesax-alpha';
import 'vuesax-alpha/theme-chalk/index.css'
import 'vuesax-alpha/theme-chalk/dark/css-vars.css'

import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
// @ts-ignore
import 'vuetify/styles'
import '@mdi/font/css/materialdesignicons.css'

// @ts-ignore
import { createPinia } from 'pinia'

import "./style.css";

const vuetify = createVuetify({
  components,
  directives,
})

const pinia = createPinia()

const app = createApp(App);
app.use(Vuesax);
app.use(vuetify);
app.use(pinia);
app.mount("#app");
