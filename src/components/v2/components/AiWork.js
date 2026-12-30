import React from 'react';

function AiWork({ language }) {
  return <main>{language === 'es' ? 'Hola mundo' : 'Hello world'}</main>;
}

export default AiWork;
