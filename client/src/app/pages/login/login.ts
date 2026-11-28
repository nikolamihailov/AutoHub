import { Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { LoginForm } from '../../features';

@Component({
  selector: 'app-login',
  imports: [LoginForm, MatIconModule],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {}
