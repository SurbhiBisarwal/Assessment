import { NgFor, NgIf } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router, RouterOutlet, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { SubjectService } from './subject.service';

@Component({
  selector: 'app-root',
  imports: [NgFor, RouterOutlet, NgIf],
  // include NgIf so templates can use *ngIf
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit {
  ngOnInit(): void {
    this.subjectsService.score$.subscribe((result) => {
      if (result) {
        console.log('Score received in parent:', result);

        const subjectItem = this.data.find((d) => d.subject === result.subject);
        if (subjectItem) {
          subjectItem.performance = `${result.score}/${result.total}`;
          this.updateCompletedCount();
        }
      }
    });

    this.router.events
      .pipe(filter((e) => e instanceof NavigationEnd))
      .subscribe((e) => {
        const nav = e as NavigationEnd;
        this.showFiller =
          nav.urlAfterRedirects === '/' || nav.urlAfterRedirects === '';
      });

    const stored = localStorage.getItem('theme');
    this.isDark = stored === 'dark';
    if (this.isDark) document.body.classList.add('dark-theme');
    this.updateCompletedCount();
  }
  isDark: boolean = false;
  isMenuOpen: boolean = false;
  helpVisible: boolean = false;
  completedCount: number = 0;
  data: any[];
  showFiller: boolean = true;
  showAssessment: boolean = false;
  selectedSubjectForCheck: any = null;
  constructor(
    private subjectsService: SubjectService,
    private router: Router,
  ) {
    this.data = this.subjectsService.getAllSubjects();
  }

  toggleTheme() {
    this.isDark = !this.isDark;
    if (this.isDark) {
      document.body.classList.add('dark-theme');
      localStorage.setItem('theme', 'dark');
    } else {
      document.body.classList.remove('dark-theme');
      localStorage.setItem('theme', 'light');
    }
  }

  updateCompletedCount() {
    this.completedCount = (this.data || []).filter(
      (d) => d.performance && d.performance !== 'Not Done',
    ).length;
  }

  toggleHelp() {
    this.helpVisible = !this.helpVisible;
  }

  getRoute(subject: string) {
    switch (subject) {
      case 'General Knowledge':
        return '/general-knowledge';
      case 'Maths':
        return '/maths';
      case 'Computers':
        return '/computers';
      case 'Chemistry':
        return '/chemistry';
      default:
        return '/';
    }
  }

  navigateTo(subject: string) {
    this.showFiller = false;
    const route = this.getRoute(subject);
    this.router.navigate([route]);
  }

  checkSubject(subject: string) {
    this.selectedSubjectForCheck =
      this.subjectsService.getSubjectByName(subject);
    this.showFiller = false;
    this.router.navigate(['/assessment'], { queryParams: { subject } });
  }

  closeAssessment() {
    this.router.navigate(['/']);
    this.showAssessment = false;
    this.selectedSubjectForCheck = null;
    this.showFiller = false;
  }
}
