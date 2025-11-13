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
    //  Subscribe to receive scores from children
    this.subjectsService.score$.subscribe((result) => {
      if (result) {
        console.log('Score received in parent:', result);

        // Example: update the data table with the performance
        const subjectItem = this.data.find((d) => d.subject === result.subject);
        if (subjectItem) {
          subjectItem.performance = `${result.score}/${result.total}`;
        }
      }
    });

    // Show/hide the table based on current route. When user navigates back to
    // '/', show the table again. We listen to NavigationEnd so the URL is final.
    this.router.events
      .pipe(filter((e) => e instanceof NavigationEnd))
      .subscribe((e) => {
        const nav = e as NavigationEnd;
        this.showFiller =
          nav.urlAfterRedirects === '/' || nav.urlAfterRedirects === '';
      });
  }
  data: any[];
  showFiller: boolean = true;
  showAssessment: boolean = false;
  selectedSubjectForCheck: any = null;
  constructor(private subjectsService: SubjectService, private router: Router) {
    this.data = this.subjectsService.getAllSubjects();
  }

  // Return the route for a subject (no side-effects)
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

  // Navigate to a subject and hide the table. Use this from the template so no
  // state is changed during template evaluation (prevents ExpressionChangedAfterItHasBeenCheckedError).
  navigateTo(subject: string) {
    this.showFiller = false;
    const route = this.getRoute(subject);
    this.router.navigate([route]);
  }

  // Open assessment review for a subject (called by Check button)
  checkSubject(subject: string) {
    this.selectedSubjectForCheck =
      this.subjectsService.getSubjectByName(subject);
    this.showFiller = false;
    // Navigate to assessment component with subject as query param
    this.router.navigate(['/assessment'], { queryParams: { subject } });
  }

  // Close assessment review and return to table
  closeAssessment() {
    this.showAssessment = false;
    this.selectedSubjectForCheck = null;
    this.showFiller = true;
  }
}
