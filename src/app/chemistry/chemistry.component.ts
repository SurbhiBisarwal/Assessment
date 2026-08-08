import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { SubjectService } from '../subject.service';
import { NgClass, NgFor, NgIf } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-chemistry',
  imports: [NgFor, NgIf, NgClass],
  templateUrl: './chemistry.component.html',
  styleUrls: ['./chemistry.component.scss'],
})
export class ChemistryComponent implements OnInit {
  subject: any;
  @Output() submitToParent = new EventEmitter<{
    score: number;
    total: number;
  }>();

  constructor(
    private subjectsService: SubjectService,
    private router: Router,
    private route: ActivatedRoute,
  ) {
    this.subject = this.subjectsService.getSubjectByName('Chemistry');
  }

  ngOnInit(): void {
    console.log(this.subject);
    // open summary or go to specific question if query params present
    const qp = this.route.snapshot.queryParams;
    if (qp['showSummary']) {
      this.showSummary =
        qp['showSummary'] === 'true' || qp['showSummary'] === true;
    }
    if (qp['question']) {
      const idx = parseInt(qp['question'], 10);
      if (
        !isNaN(idx) &&
        idx >= 0 &&
        idx < (this.subject?.questions?.length || 0)
      ) {
        this.currentIndex = idx;
        this.showSummary = false;
      }
    }
  }
  currentIndex = 0;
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
  selectedOptions: number[] = [];
  selectOption(optionIndex: number) {
    // console.log('Selected option index:', optionIndex);
    this.selectedOptions[this.currentIndex] = optionIndex;
  }

  getAnswerSummary(): (number | string)[] {
    return this.selectedOptions.map((option) =>
      option === -1 ? 'Not Attempted' : option,
    );
  }

  showSummary: boolean = false;
  getSelectedLetter(index: number | string) {
    if (typeof index === 'string') {
      return index === 'Not Attempted' ? 'Not Attempted' : 'Not Answered';
    }
    return index >= 0 ? String.fromCharCode(65 + index) : ' ';
  }

  getAnswerClass(index: number): string {
    const selected = this.selectedOptions[index];
    const correct = this.subject.questions[index].answer;

    if (selected === undefined || selected === -1) {
      return 'not-attempted';
    } else if (selected + 1 === correct) {
      return 'correct';
    } else {
      return 'wrong';
    }
  }

  submitAnswers(): void {
    const correctCount = this.subject.questions.reduce(
      (count: number, q: any, i: number) =>
        this.selectedOptions[i] !== undefined &&
        this.selectedOptions[i] + 1 === q.answer
          ? count + 1
          : count,
      0,
    );

    this.showSummary = true;
    console.log(correctCount);

    // Store selections in service so assessment component can retrieve them
    this.subjectsService.storeSelections(
      this.subject.subject,
      this.selectedOptions,
    );

    this.subjectsService.sendScore({
      subject: this.subject.subject,
      score: correctCount,
      total: this.subject.questions.length,
    });
  }

  submitAndReturn(): void {
    // send score and navigate back to table
    this.submitAnswers();
    this.router.navigate(['/']);
  }

  goToQuestion(index: number) {
    // open a specific question (hide summary)
    this.currentIndex = index;
    this.showSummary = false;
  }
}
