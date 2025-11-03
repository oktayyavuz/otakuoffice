import { app, BrowserWindow, ipcMain, dialog, shell } from 'electron';
import { join } from 'path';
import { existsSync, mkdirSync } from 'fs';
import * as dns from 'dns';
import * as http from 'http';
import { notesDb, todosDb, preferencesDb, emailTemplatesDb, getStats, type EmailTemplate, initializeDatabaseModule } from './database';



dns.setDefaultResultOrder('ipv4first');


app.commandLine.appendSwitch('host-rules', 'MAP localhost 127.0.0.1');
app.commandLine.appendSwitch('host-resolver-rules', 'MAP localhost 127.0.0.1');


async function initializeDatabase() {
  initializeDatabaseModule(app);
  console.log('JSON veritabanı sistemi hazır');
  console.log('Veritabanı dizini:', app.getPath('userData') + '/data');
}

let mainWindow: BrowserWindow | null = null;


const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });
}

function createWindow() {
  let iconPath: string | undefined;
  
  
  const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;
  
  if (isDev) {
    
    const possiblePaths = [
      join(app.getAppPath(), 'assets', 'icon.ico'),
      join(app.getAppPath(), 'assets', 'icon.png'),
      join(process.cwd(), 'assets', 'icon.ico'),
      join(process.cwd(), 'assets', 'icon.png'),
      join(__dirname, '../../assets/icon.ico'),
      join(__dirname, '../../assets/icon.png'),
    ];
    
    for (const path of possiblePaths) {
      if (existsSync(path)) {
        iconPath = path;
        console.log('✅ Found icon:', iconPath);
        break;
      }
    }
    
    if (!iconPath) {
      console.log('⚠️  No icon found. Tried paths:');
      possiblePaths.forEach(p => console.log('  -', p));
    }
  } else {
    
    const icoPath = join(__dirname, '../assets/icon.ico');
    const pngPath = join(__dirname, '../assets/icon.png');
    iconPath = existsSync(icoPath) ? icoPath : (existsSync(pngPath) ? pngPath : undefined);
    if (iconPath) {
      console.log('Using icon in production:', iconPath);
    }
  }
  
  const windowOptions: Electron.BrowserWindowConstructorOptions = {
    width: 1400,
    height: 900,
    minWidth: 1200,
    minHeight: 700,
    frame: false,
    titleBarStyle: 'hidden',
    webPreferences: {
      preload: join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: false, 
      allowRunningInsecureContent: false,
    },
    backgroundColor: '#fef7ff',
  };

  
  if (iconPath) {
    windowOptions.icon = iconPath;
  }

  mainWindow = new BrowserWindow(windowOptions);
  
  
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  
  mainWindow.webContents.once('did-finish-load', () => {
    console.log('✅ Page loaded successfully');
    
    if (isDev) {
      setTimeout(() => {
        mainWindow?.webContents.openDevTools();
      }, 1000);
    } else {
      
      console.log('💡 Press F12 or Ctrl+Shift+I to open DevTools in production');
      
      
      if (mainWindow) {
        mainWindow.webContents.on('console-message', (event, level, message, line, sourceId) => {
          if (level === 3) { 
            console.error(`[Renderer Error] ${message}`);
          }
        });
      }
    }
  });
  
  
  mainWindow.webContents.on('before-input-event', (event, input) => {
    if (!isDev) {
      
      if (input.key === 'F12' || (input.control && input.shift && input.key === 'I')) {
        event.preventDefault();
        if (mainWindow) {
          if (mainWindow.webContents.isDevToolsOpened()) {
            mainWindow.webContents.closeDevTools();
          } else {
            mainWindow.webContents.openDevTools();
          }
        }
      }
    }
  });
  
  
  mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription, validatedURL) => {
    console.error('❌ Page load failed:', {
      errorCode,
      errorDescription,
      url: validatedURL
    });
    
    
    if (!isDev && mainWindow) {
      mainWindow.webContents.openDevTools();
      console.error('🔧 DevTools opened due to load error');
    }
  });
  
  
  if (mainWindow) {
    mainWindow.webContents.on('crashed', (event, killed) => {
      console.error('❌ Renderer process crashed, killed:', killed);
      if (!isDev) {
        mainWindow?.webContents.openDevTools();
      }
    });
  }
  
  
  mainWindow.webContents.on('render-process-gone', (event, details) => {
    console.error('❌ Renderer process crashed:', details);
  });

  if (isDev) {
    
    const viteUrl = 'http://127.0.0.1:5173';
    console.log('🔍 Checking Vite server availability...');
    
    
    
    
    const checkViteServer = (retries = 30): Promise<void> => {
      return new Promise((resolve, reject) => {
        let successCount = 0;
        const requiredSuccesses = 3;
        
        const attemptCheck = () => {
          const req = http.get(viteUrl, { timeout: 3000 }, (res) => {
          
          res.on('data', () => {}); 
          res.on('end', () => {
              successCount++;
              
              if (successCount >= requiredSuccesses) {
                console.log('✅ Vite server is running and responding (stable)');
            resolve();
              } else {
                
                setTimeout(attemptCheck, 500);
              }
          });
        });
        
        req.on('error', (err) => {
          req.destroy();
            successCount = 0; 
          if (retries > 0) {
            console.log(`⏳ Vite server not ready (${err.message}), retrying... (${retries} attempts left)`);
              setTimeout(() => checkViteServer(retries - 1).then(resolve).catch(reject), 2000);
          } else {
            console.error('❌ Vite server is not responding after all retries');
            reject(new Error('Vite server not available'));
          }
        });
        
        req.on('timeout', () => {
          req.destroy();
            successCount = 0; 
          if (retries > 0) {
            console.log(`⏳ Vite server timeout, retrying... (${retries} attempts left)`);
              setTimeout(() => checkViteServer(retries - 1).then(resolve).catch(reject), 2000);
          } else {
            reject(new Error('Vite server timeout'));
          }
        });
        };
        
        attemptCheck();
      });
    };
    
    
    
    checkViteServer()
      .then(() => {
        if (!mainWindow) return;
        
        
        
        setTimeout(() => {
          if (!mainWindow) return;
          
          console.log('🚀 Loading Vite dev server:', viteUrl);
          mainWindow.loadURL(viteUrl).then(() => {
            console.log('✅ Successfully loaded:', viteUrl);
          }).catch((err) => {
            console.error('❌ Failed to load URL:', err.message);
            
            const retryLoad = (retries = 15) => {
              if (!mainWindow || retries === 0) {
                if (retries === 0) {
                  console.error('❌ All retries failed');
                  
                  checkViteServer(10)
                    .then(() => {
                      if (mainWindow) {
                        console.log('🔄 Vite server is back online, retrying load...');
                        mainWindow.loadURL(viteUrl).catch(() => {
                          console.error('❌ Final load attempt failed');
                        });
                      }
                    })
                    .catch(() => {
                      console.error('💡 Vite server is not responding. Please restart: npm run dev');
                    });
                }
                return;
              }
              
              
              setTimeout(() => {
                if (!mainWindow) return;
                
                console.log(`🔄 Retrying loadURL... (${retries} attempts left)`);
                mainWindow.loadURL(viteUrl).then(() => {
                  console.log('✅ Successfully loaded after retry');
                }).catch((err2) => {
                  retryLoad(retries - 1);
                });
              }, 3000);
            };
            
            retryLoad();
          });
        }, 2000);
      })
      .catch((err) => {
        console.error('❌ Could not verify Vite server:', err.message);
        console.error('💡 Vite server may be restarting after build...');
        
        setTimeout(() => {
          if (mainWindow) {
            console.log('🔄 Attempting direct load (last resort)...');
            mainWindow.loadURL(viteUrl).catch((loadErr) => {
              console.error('❌ Direct load failed:', loadErr.message);
              console.error('💡 Please wait a few seconds and the app will retry automatically');
              
              
              setTimeout(() => {
                checkViteServer(10)
                  .then(() => {
                    if (mainWindow) {
                      console.log('✅ Vite server is now ready, loading...');
                      mainWindow.loadURL(viteUrl).catch((err) => {
                        console.error('❌ Still failed:', err.message);
                      });
                    }
                  })
                  .catch(() => {
                    console.error('💡 Vite server is not responding. Please restart: npm run dev');
                  });
              }, 5000);
            });
          }
        }, 3000);
      });
  } else {
    
    const appPath = app.getAppPath();
    console.log('📂 App path:', appPath);
    console.log('📂 __dirname:', __dirname);
    
    
    const possiblePaths = [
      join(__dirname, '../dist/index.html'),  
      join(appPath, 'dist/index.html'),        
      join(__dirname, '../../dist/index.html'), 
    ];
    
    let indexPath: string | null = null;
    for (const path of possiblePaths) {
      if (existsSync(path)) {
        indexPath = path;
        console.log('✅ Found index.html at:', path);
        break;
      }
      console.log('⚠️  Not found:', path);
    }
    
    if (!indexPath) {
      console.error('❌ index.html not found in any expected location!');
      if (mainWindow) {
        mainWindow.webContents.openDevTools();
      }
      return;
    }
    
    
    console.log('📂 Loading index:', indexPath);
    mainWindow.loadFile(indexPath).then(() => {
      console.log('✅ Production index loaded successfully');
      
      
      mainWindow?.webContents.once('did-finish-load', () => {
        console.log('✅ Page finished loading');
        console.log('📍 Current URL:', mainWindow?.webContents.getURL());
        
        
        setTimeout(() => {
          if (mainWindow && !mainWindow.webContents.isDevToolsOpened()) {
            console.log('⚠️ Opening DevTools for debugging');
            mainWindow.webContents.openDevTools();
          }
        }, 2000);
      });
    }).catch((err) => {
      console.error('❌ Failed to load production index:', err);
      console.error('Error details:', err.message);
      
      if (mainWindow) {
        mainWindow.webContents.openDevTools();
      }
    });
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(async () => {
  await initializeDatabase();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});


ipcMain.handle('app-minimize', () => {
  mainWindow?.minimize();
});

ipcMain.handle('app-maximize', () => {
  if (mainWindow?.isMaximized()) {
    mainWindow.unmaximize();
  } else {
    mainWindow?.maximize();
  }
});

ipcMain.handle('app-close', () => {
  mainWindow?.close();
});

ipcMain.handle('show-open-dialog', async (_, options) => {
  const result = await dialog.showOpenDialog(mainWindow!, options);
  return result;
});

ipcMain.handle('show-save-dialog', async (_, options) => {
  const result = await dialog.showSaveDialog(mainWindow!, options);
  return result;
});


ipcMain.handle('open-external', async (_, url: string) => {
  try {
    await shell.openExternal(url);
    return { success: true };
  } catch (error) {
    console.error('Failed to open external URL:', error);
    return { success: false, error: String(error) };
  }
});


ipcMain.handle('db-notes-get-all', async () => {
  try {
    const notes = notesDb.getAll();
    const sorted = notes.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
    console.log(`✅ Loaded ${sorted.length} notes`);
    return sorted;
  } catch (error) {
    console.error('❌ Error fetching notes:', error);
    return [];
  }
});

ipcMain.handle('db-notes-create', async (_, data) => {
  return notesDb.create(data);
});

ipcMain.handle('db-notes-update', async (_, { id, data }) => {
  return notesDb.update(id, data);
});

ipcMain.handle('db-notes-delete', async (_, id) => {
  notesDb.delete(id);
  return { success: true };
});

ipcMain.handle('db-todos-get-all', async () => {
  try {
    const todos = todosDb.getAll();
    console.log(`✅ Loaded ${todos.length} todos`);
    
    return todos.sort((a, b) => {
    const priorityOrder = { high: 1, medium: 2, low: 3 };
    const aPriority = priorityOrder[a.priority as keyof typeof priorityOrder] || 2;
    const bPriority = priorityOrder[b.priority as keyof typeof priorityOrder] || 2;
    if (aPriority !== bPriority) {
      return aPriority - bPriority;
    }
    
    if (a.deadline && b.deadline) {
      return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
    }
    if (a.deadline) return -1;
    if (b.deadline) return 1;
    
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
  } catch (error) {
    console.error('❌ Error fetching todos:', error);
    return [];
  }
});

ipcMain.handle('db-todos-create', async (_, data) => {
  return todosDb.create(data);
});

ipcMain.handle('db-todos-update', async (_, { id, data }) => {
  return todosDb.update(id, data);
});

ipcMain.handle('db-todos-delete', async (_, id) => {
  todosDb.delete(id);
  return { success: true };
});

ipcMain.handle('db-preferences-get', async () => {
  try {
    const prefs = preferencesDb.getAll();
    console.log(`✅ Loaded preferences: ${Object.keys(prefs).length} keys`);
    return prefs;
  } catch (error) {
    console.error('❌ Error fetching preferences:', error);
    return {};
  }
});

ipcMain.handle('db-preferences-set', async (_, { key, value }) => {
  return preferencesDb.set(key, value);
});


ipcMain.handle('db-email-templates-get-all', async () => {
  try {
    const templates = emailTemplatesDb.getAll();
    const sorted = templates.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
    console.log(`✅ Loaded ${sorted.length} email templates`);
    return sorted;
  } catch (error) {
    console.error('❌ Error fetching email templates:', error);
    return [];
  }
});

ipcMain.handle('db-email-templates-create', async (_, data) => {
  try {
    return emailTemplatesDb.create(data);
  } catch (error) {
    console.error('Error creating email template:', error);
    throw error;
  }
});

ipcMain.handle('db-email-templates-update', async (_, { id, data }) => {
  try {
    return emailTemplatesDb.update(id, data);
  } catch (error) {
    console.error('Error updating email template:', error);
    throw error;
  }
});

ipcMain.handle('db-email-templates-delete', async (_, id) => {
  try {
    const template = emailTemplatesDb.getAll().find(t => t.id === id);
    emailTemplatesDb.delete(id);
    return template || null;
  } catch (error) {
    console.error('Error deleting email template:', error);
    throw error;
  }
});


ipcMain.handle('db-stats-get', async () => {
  try {
    return getStats();
  } catch (error) {
    console.error('Error fetching stats:', error);
    return { totalNotes: 0, totalTodos: 0, completedTodos: 0, totalTemplates: 0 };
  }
});

ipcMain.handle('db-email-templates-create-examples', async () => {
  try {
    const examples = [
      {
        title: 'Toplantı Daveti',
        subject: '{{company}} ile Toplantı Daveti - {{date}}',
        body: `Sayın {{name}},

{{company}} ile yapılacak toplantıya katılımınızı rica ederiz.

Toplantı Detayları:
- Tarih: {{date}}
- Saat: 14:00
- Konum: Ofis Toplantı Salonu

Katılımınızı {{email}} adresine onaylamanızı rica ederiz.

Saygılarımızla,
{{name}}`,
        category: 'İş',
        variables: JSON.stringify(['name', 'company', 'date', 'email']),
      },
      {
        title: 'Resmi Yazışma',
        subject: '{{company}} - Resmi Yazışma',
        body: `Sayın {{name}},

{{company}} adına size ulaşıyoruz.

Bu yazı, resmi bir yazışma örneğidir. Gerekli bilgiler aşağıdaki gibidir:

- İsim: {{name}}
- Firma: {{company}}
- İletişim: {{email}}
- Telefon: {{phone}}

Detaylı bilgi için lütfen bizimle iletişime geçiniz.

Saygılarımızla,
{{company}} Ekibi`,
        category: 'Resmi',
        variables: JSON.stringify(['name', 'company', 'email', 'phone']),
      },
      {
        title: 'Teşekkür E-postası',
        subject: 'Teşekkürler {{name}}',
        body: `Merhaba {{name}},

Size ve {{company}} ekibine teşekkür etmek istiyoruz.

{{date}} tarihinde gerçekleştirdiğimiz iş birliği için minnettarız. 

Sorularınız için bize {{email}} adresinden veya {{phone}} numarasından ulaşabilirsiniz.

Tekrar teşekkürler,
İyi çalışmalar dileriz.`,
        category: 'Kişisel',
        variables: JSON.stringify(['name', 'company', 'date', 'email', 'phone']),
      },
      {
        title: 'Toplantı Özeti',
        subject: '{{date}} Toplantı Özeti - {{company}}',
        body: `Sayın {{name}},

{{date}} tarihinde {{company}} ile yaptığımız toplantının özeti aşağıdadır:

Toplantı Katılımcıları:
- {{name}}

Gündem Maddeleri:
1. Proje durumu
2. Ertesi adımlar
3. Kararlar

Detaylı bilgi için lütfen bizimle iletişime geçin: {{email}} / {{phone}}

Saygılarımızla,
Toplantı Ekibi`,
        category: 'İş',
        variables: JSON.stringify(['name', 'company', 'date', 'email', 'phone']),
      },
      {
        title: 'Onay E-postası',
        subject: 'Onay: {{subject}}',
        body: `Sayın {{name}},

{{company}} adına, aşağıdaki konuda onayınızı almak istiyoruz:

Konu: {{subject}}
Tarih: {{date}}

Onayınız için {{email}} adresine veya {{phone}} numarasına dönüş yapabilirsiniz.

Teşekkür ederiz.`,
        category: 'Resmi',
        variables: JSON.stringify(['name', 'company', 'subject', 'date', 'email', 'phone']),
      },
    ];

    const created: EmailTemplate[] = [];
    for (const example of examples) {
      created.push(emailTemplatesDb.create(example));
    }

    return created;
  } catch (error) {
    console.error('Error creating example templates:', error);
    throw error;
  }
});

