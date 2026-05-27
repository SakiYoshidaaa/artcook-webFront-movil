import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ManualidadesComponent } from './manualidades';
import { RouterTestingModule } from '@angular/router/testing';

TestBed.configureTestingModule({
  imports: [ManualidadesComponent, RouterTestingModule]
});

describe('ManualidadesComponent', () => {
  let component: ManualidadesComponent;
  let fixture: ComponentFixture<ManualidadesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ManualidadesComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ManualidadesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
