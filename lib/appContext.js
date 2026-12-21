import {createContext,useContext} from 'react';
export const AppContext=createContext({config:null,session:null});
export const useApp=()=>useContext(AppContext);
