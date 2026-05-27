import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RecetasComponent } from './recetas';
import { RouterTestingModule } from '@angular/router/testing';

TestBed.configureTestingModule({
  imports: [RecetasComponent, RouterTestingModule]
});

describe('RecetasComponent', () => {
  let component: RecetasComponent;
  let fixture: ComponentFixture<RecetasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RecetasComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RecetasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
