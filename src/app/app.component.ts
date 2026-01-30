import { Component } from '@angular/core';
import { MediaControlPanelComponent } from './media-control-panel/media-control-panel.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [MediaControlPanelComponent],
  template: `<app-media-control-panel />`,
})
export class AppComponent { }
