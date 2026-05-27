import { Routes } from '@angular/router';
import { HomeComponent } from './components/home/home';
import { LoginComponent } from './components/login/login';
import { RegistroComponent } from './components/registro/registro';
import { VerificarComponent } from './components/verificar/verificar';
import { RecetasComponent } from './components/recetas/recetas';
import { ManualidadesComponent } from './components/manualidades/manualidades';
import { AdminComponent } from './components/admin/admin';
import { authGuard } from './guards/auth-guard';
import { adminGuard } from './guards/admin-guard';
import { verificadoGuard } from './guards/verificado-guard';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'login', component: LoginComponent, canActivate: [verificadoGuard] },
  { path: 'registro', component: RegistroComponent, canActivate: [verificadoGuard] },
  { path: 'verificar', component: VerificarComponent },
  { path: 'usuario/verificar', component: VerificarComponent },
  { path: 'recetas', component: RecetasComponent, canActivate: [authGuard] },
  { path: 'manualidades', component: ManualidadesComponent, canActivate: [authGuard] },
  { path: 'admin', component: AdminComponent, canActivate: [adminGuard] },
  { path: '**', redirectTo: '' },        
];
