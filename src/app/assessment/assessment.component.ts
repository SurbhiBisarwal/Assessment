import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { SubjectService } from '../subject.service';
import { NgFor, NgIf, NgClass } from '@angular/common';

@Component({
  selector: 'app-assessment',
  imports: [NgFor, NgIf, NgClass],
  templateUrl: './assessment.component.html',
  styleUrls: ['./assessment.component.scss'],
})
export class AssessmentComponent implements OnInit {
  subject: any;
  subjectName: string = '';
  currentIndex: number = 0; // Track which question to display

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private subjectsService: SubjectService,
  ) {}

  ngOnInit(): void {
    // Get subject name from query param
    this.route.queryParams.subscribe((params) => {
      this.subjectName = params['subject'] || '';
      if (this.subjectName) {
        this.subject = this.subjectsService.getSubjectByName(this.subjectName);
      }
    });
  }

  // Get stored selections for a subject from the service
  getStoredSelections(): number[] {
    return this.subjectsService.getStoredSelections(this.subjectName);
  }

  // Get answer class for a question (correct, wrong, not-attempted)
  getAnswerClass(questionIndex: number): string {
    const selections = this.getStoredSelections();
    const selectedIndex = selections[questionIndex];

    if (selectedIndex === undefined || selectedIndex === -1) {
      return 'not-attempted';
    }

    const correct = this.subject.questions[questionIndex].answer;
    if (selectedIndex + 1 === correct) {
      return 'correct';
    } else {
      return 'wrong';
    }
  }

  // Get selected letter for display
  getSelectedLetter(questionIndex: number): string {
    const selections = this.getStoredSelections();
    const selectedIndex = selections[questionIndex];

    if (selectedIndex === undefined || selectedIndex === -1) {
      return 'Not Attempted';
    }
    return String.fromCharCode(65 + selectedIndex); // 65 = 'A'
  }

  // Get correct answer letter
  getCorrectAnswerLetter(questionIndex: number): string {
    if (!this.subject || !this.subject.questions[questionIndex]) return '';
    const correctIndex = this.subject.questions[questionIndex].answer - 1; // 1-based to 0-based
    return String.fromCharCode(65 + correctIndex);
  }

  // Navigate back to the home table
  goBack() {
    this.router.navigate(['/']);
  }

  // Navigation methods
  get currentQuestion() {
    return this.subject?.questions[this.currentIndex];
  }

  nextQuestion() {
    if (this.currentIndex < this.subject.questions.length - 1) {
      this.currentIndex++;
    }
  }

  previousQuestion() {
    if (this.currentIndex > 0) {
      this.currentIndex--;
    }
  }
}
