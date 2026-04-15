import uploadCommand from './upload.js';
import productsCommand from './products.js';
import buyCommand from './buy.js';
import reportCommand from './report.js';

export const commandModules = [uploadCommand, productsCommand, buyCommand, reportCommand];
export const commandData = commandModules.map((command) => command.data.toJSON());
