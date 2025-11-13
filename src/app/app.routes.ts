import { Routes } from '@angular/router';
import { ChemistryComponent } from './chemistry/chemistry.component';
import { MathComponent } from './math/math.component';
import { ComputerComponent } from './computer/computer.component';
import { AppComponent } from './app.component';
import { GeneralKnowledgeComponent } from './general-knowledge/general-knowledge.component';
import { AssessmentComponent } from './assessment/assessment.component';

export const routes: Routes = [
  { path: 'general-knowledge', component: GeneralKnowledgeComponent },
  { path: 'maths', component: MathComponent },
  { path: 'computers', component: ComputerComponent },
  { path: 'chemistry', component: ChemistryComponent },
  { path: 'assessment', component: AssessmentComponent },
];
