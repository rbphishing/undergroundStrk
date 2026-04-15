const prefix = '[FreeFireBot]';

export const info = (...messages) => console.log(prefix, ...messages);
export const warn = (...messages) => console.warn(prefix, ...messages);
export const error = (...messages) => console.error(prefix, ...messages);
