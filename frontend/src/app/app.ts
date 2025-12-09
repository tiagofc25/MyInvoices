import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected title = signal('Hello world');
  private count = 0;

  updateTitle() {
    this.title.set('Title Updated ' + ++this.count);
    this.title.update(title => title.toUpperCase());
  }
}