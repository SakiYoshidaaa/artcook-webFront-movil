import { ComponentFixture, TestBed } from '@angular/core/testing';
import { VerificarComponent } from './verificar';
import { RouterTestingModule } from '@angular/router/testing';

TestBed.configureTestingModule({
  imports: [VerificarComponent, RouterTestingModule]
});

describe('VerificarComponent', () => {
  let component: VerificarComponent;
  let fixture: ComponentFixture<VerificarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VerificarComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(VerificarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
