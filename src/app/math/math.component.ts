import { Component, OnInit } from '@angular/core';
import { SubjectService } from '../subject.service';
import { NgClass, NgFor, NgIf } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-math',
  imports: [NgFor, NgIf, NgClass],
  templateUrl: './math.component.html',
  styleUrls: ['./math.component.scss'],
})
export class MathComponent implements OnInit {
  subject: any;
  selectedOptions: number[] = [];
  showSummary: boolean = false;
  constructor(
    private subjectsService: SubjectService,
    private router: Router,
    private route: ActivatedRoute,
  ) {
    this.subject = this.subjectsService.getSubjectByName('Maths');
  }

  ngOnInit(): void {
    console.log(this.subject);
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

  selectOption(optionIndex: number) {
    // console.log('Selected option index:', optionIndex);
    this.selectedOptions[this.currentIndex] = optionIndex;
  }

  getAnswerSummary(): (number | string)[] {
    return this.selectedOptions.map((option) =>
      option === -1 ? 'Not Attempted' : option,
    );
  }

  submitAnswers(): void {
    // compute correct answers (data uses 1-based answer values)
    const correctCount = this.subject.questions.reduce(
      (count: number, q: any, i: number) =>
        this.selectedOptions[i] !== undefined &&
        this.selectedOptions[i] + 1 === q.answer
          ? count + 1
          : count,
      0,
    );

    this.showSummary = true;
    console.log('Math summary (selected):', this.getAnswerSummary());
    console.log('Math correct count:', correctCount);

    // Store selections in service so assessment component can retrieve them
    this.subjectsService.storeSelections(
      this.subject.subject,
      this.selectedOptions,
    );

    // notify parent/service
    this.subjectsService.sendScore({
      subject: this.subject.subject,
      score: correctCount,
      total: this.subject.questions.length,
    });
  }

  getSelectedLetter(index: number | string) {
    if (typeof index === 'string') {
      return index === 'Not Attempted' ? 'Not Attempted' : 'Not Answered';
    }
    return index >= 0 ? String.fromCharCode(65 + index) : ' '; // 65 = 'A'
  }
  getAnswerClass(index: number): string {
    const selected = this.selectedOptions[index];
    const correct = this.subject.questions[index].answer; // answer is 1-based in the data

    if (selected === undefined || selected === -1) {
      return 'not-attempted';
    } else if (selected + 1 === correct) {
      return 'correct';
    } else {
      return 'wrong';
    }
  }

  submitAndReturn(): void {
    this.submitAnswers();
    this.router.navigate(['/']);
  }

  goToQuestion(index: number) {
    this.currentIndex = index;
    this.showSummary = false;
  }
}
