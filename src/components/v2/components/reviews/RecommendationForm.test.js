import ReactDOM from 'react-dom';
import { act, Simulate } from 'react-dom/test-utils';
import { I18nProvider, LOCALES } from '../../i18n';
import { RecommendationForm } from './RecommendationForm';
import { recommendationInput } from './recommendations';

beforeAll(() => { global.crypto = require('crypto').webcrypto; });

test('the relationship defaults to teammate and both choices pass submission validation', () => {
  const container = document.createElement('div');
  act(() => {
    ReactDOM.render(<I18nProvider locale={LOCALES.ENGLISH}><RecommendationForm /></I18nProvider>, container);
  });
  try {
    const form = container.querySelector('form');
    const submit = form.querySelector('button[type="submit"]');
    expect(submit.disabled).toBe(true);
    form.elements.displayName.value = 'Alex';
    form.elements.oneWord.value = 'Thoughtful';
    form.elements.recommendation.value = 'A pleasure to work together.';
    act(() => { Simulate.change(form.elements.recommendation); });
    expect(submit.disabled).toBe(true);
    const dialog = form.querySelector('dialog');
    dialog.showModal = jest.fn();
    act(() => { Simulate.submit(form); });
    expect(dialog.showModal).not.toHaveBeenCalled();
    expect(form.querySelector('#avatar-error')).toBeTruthy();
    const [upload, choose] = form.querySelectorAll('.avatar-controls button');
    expect(upload.textContent).toBe('Upload a photo');
    act(() => { Simulate.click(choose); });
    act(() => { Simulate.click(form.querySelector('.portrait-grid button')); });
    expect(form.querySelector('#avatar-error')).toBeNull();
    expect(submit.disabled).toBe(false);
    for (const [word, disabled] of [['   ', true], ['two words', true], ['  10/10!  ', false]]) {
      form.elements.oneWord.value = word;
      act(() => { Simulate.change(form.elements.oneWord); });
      expect(submit.disabled).toBe(disabled);
    }
    for (const relationship of ['teammate', 'client']) {
      if (relationship === 'client') form.querySelector('[value="client"]').click();
      act(() => { Simulate.submit(form); });
      expect(dialog.showModal).toHaveBeenCalledTimes(1);
      expect(recommendationInput(new FormData(form)).relationship).toBe(relationship);
      dialog.showModal.mockClear();
    }
    const remove = Array.from(form.querySelectorAll('.avatar-controls button')).find(button => button.textContent === 'Remove avatar');
    act(() => { Simulate.click(remove); });
    expect(submit.disabled).toBe(true);
  } finally {
    act(() => { ReactDOM.unmountComponentAtNode(container); });
  }
});
