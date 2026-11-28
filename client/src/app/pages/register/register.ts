import { Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RegisterForm } from '../../features';

@Component({
  selector: 'app-register',
  imports: [RegisterForm, MatIconModule],
  templateUrl: './register.html',
  styleUrl: './register.scss',
})
export class Register {}
