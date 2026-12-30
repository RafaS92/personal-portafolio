import { useState } from 'react';
import translate from '../../i18n/translate';
import rules from './recommendationRules.json';
const {
  fields: fieldRules,
  oneWordPattern
} = rules;
function checkField(name, field) {
  const value = field.type === 'radio' ? field.form.elements.namedItem(name).value : field.value.trim();
  if (field.required && !value) return 'required';
  if ([...value].length > fieldRules[name].limit) return 'tooLong';
  if (field.validity.patternMismatch) return 'oneWordFormat';
}
function namedField(form, name) {
  const control = form.elements.namedItem(name);
  return control instanceof Element ? control : control[0];
}
export function fieldsAreValid(form) {
  return Object.keys(fieldRules).every(name => !checkField(name, namedField(form, name)));
}
export function useRecommendationValidation() {
  const [errors, setErrors] = useState({});
  function fieldProps(name) {
    function validate(field) {
      const problem = checkField(name, field);
      setErrors(previous => ({
        ...previous,
        [name]: problem
      }));
    }
    return {
      name,
      required: fieldRules[name].required,
      pattern: name === 'oneWord' ? oneWordPattern : undefined,
      'aria-invalid': errors[name] ? true : undefined,
      'aria-describedby': errors[name] ? `error-${name}` : undefined,
      onBlur: event => validate(event.currentTarget),
      onChange: event => {
        if (errors[name]) validate(event.currentTarget);
      }
    };
  }
  function fieldError(name) {
    const problem = errors[name];
    if (!problem) return null;
    const message = translate(
      `recommendations.validation.${problem}`,
      { limit: fieldRules[name].limit }
    );
    return <span id={`error-${name}`} className="field-error">{message}</span>;
  }
  function validateForm(form) {
    const problems = {};
    let firstInvalid;
    for (const name of Object.keys(fieldRules)) {
      const field = namedField(form, name);
      const problem = checkField(name, field);
      if (problem) {
        problems[name] = problem;
        firstInvalid ??= field;
      }
    }
    setErrors(problems);
    if (firstInvalid) {
      firstInvalid.focus();
      return false;
    }
    return true;
  }
  return {
    fieldProps,
    fieldError,
    validateForm
  };
}
