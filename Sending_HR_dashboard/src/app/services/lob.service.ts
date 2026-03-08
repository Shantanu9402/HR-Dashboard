import { Injectable, signal } from '@angular/core';
import { LOB } from '../models/lob.model';

@Injectable({
  providedIn: 'root'
})
export class LobService {
  selectedLOB = signal<LOB>('IGTB');

  setLOB(lob: LOB) {
    this.selectedLOB.set(lob);
  }
}
