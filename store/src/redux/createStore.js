import {createStore, applyMiddleware} from 'redux';
import logger from 'redux-logger';
import thunk from 'redux-thunk';
import { persistStore } from 'redux-persist';

import rootReducer from './rootReducer';

// the logger is noisy, keep it for development only
export const middlewares = process.env.NODE_ENV === 'production' ? [thunk] : [thunk, logger];

export const store = createStore(rootReducer, applyMiddleware(...middlewares));

export const persistor = persistStore(store)

const redux = { store, persistor };
export default redux; 