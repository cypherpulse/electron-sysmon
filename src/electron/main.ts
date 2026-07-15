import {app,BrowserWindow, Tray} from 'electron';
import {ipcMainHandle, isDev} from './util.js'
import { getStaticData, pollResources } from './resourceManager.js';
import {getAssetPath, getPreloadPath, getUIPath} from './pathResolver.js'
import { createTray } from './Tray.js'
import path from 'path';


app.on('ready',()=>{
    const mainWindow = new BrowserWindow({
        width:800,
        height:600,
        webPreferences:{
            preload:getPreloadPath()
        }
    });

    if (isDev()){
        mainWindow.loadURL('http://localhost:5123')
    }else{
        mainWindow.loadFile(getUIPath());
    }

    pollResources(mainWindow);

    ipcMainHandle("getStaticData", ()=>{
        return getStaticData();
    })

    createTray(mainWindow);
    handleCloseEvents(mainWindow);

})


function handleCloseEvents(mainWindow: BrowserWindow) {
  let willClose = false;

  mainWindow.on('close', (e) => {
    if (willClose) {
      return;
    }
    e.preventDefault();
    mainWindow.hide();
    if (app.dock) {
      app.dock.hide();
    }
  });

  app.on('before-quit', () => {
    willClose = true;
  });

  mainWindow.on('show', () => {
    willClose = false;
  });
}