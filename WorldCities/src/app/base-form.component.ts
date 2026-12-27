import { Component } from '@angular/core';
import { FormGroup, AbstractControl} from '@angular/forms';

@Component({
  selector: 'app-base-form',
  template: `
    <p>
      base-form works!
    </p>
  `,
  styles: ``
})
export abstract class BaseFormComponent {

  // The form model
  form!: FormGroup;
  
  getErrors(
    control: AbstractControl,
    displayName: string,
    customMessages: {[key:string]: string} | null = null,
  ): string[] {

    let errors: string[] = [];
    // Iterate over all active validation error keys on the control (defaulting to {} if null)
    // and build a readable error message for each key, preferring customMessages over default text.
    Object.keys(control.errors || {}).forEach((key) => {
      switch (key) {
        case 'required':
          errors.push(`${displayName} ${customMessages?.[key] ?? "is required!"}`);
          break;
        case 'pattern':
          errors.push(`${displayName} ${customMessages?.[key] ?? "contains invalid characters!"}`);
          break;
        case 'isDupeField':
          errors.push(`${displayName} ${customMessages?.[key] ?? "already exists. Please use another!"}`);
          break;
        case 'isDupeCity':
          errors.push(`${displayName} ${customMessages?.[key] ?? "already exists with that country!"}`);
          break;
        case 'passwordMismatch':
          errors.push(`${displayName} ${customMessages?.[key] ?? "doesn't match!"}`);
          break;
        default:
          errors.push(`${displayName} is invalid!`);
      }
    });

    return errors;

  }

  constructor() {
    
  }

}
