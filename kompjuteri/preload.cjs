// URA faqe ↔ procesi kryesor. Kanalet shkruhen KËTU si vargje: preload-i është
// sandbox-uar, dhe `require()` i një skedari vendës dështon në heshtje (mësim nga Libraria).
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('leviz', {
  cilesimet: {
    lexo: () => ipcRenderer.sendSync('cilesimet:lexo'),
    ruaj: (celesi, vlera) => ipcRenderer.invoke('cilesimet:ruaj', celesi, vlera),
  },
  seancat: {
    lista: () => ipcRenderer.invoke('seancat:lista'),
    ruaj: (seanca) => ipcRenderer.invoke('seancat:ruaj', seanca),
    mengjesi: (id, vlera) => ipcRenderer.invoke('seancat:mengjesi', id, vlera),
  },
  videot: {
    lista: () => ipcRenderer.invoke('videot:lista'),
    shto: (dosje) => ipcRenderer.invoke('videot:shto', !!dosje),
    ruaj: (uuid, ndr) => ipcRenderer.invoke('videot:ruaj', uuid, ndr),
    hiq: (uuid) => ipcRenderer.invoke('videot:hiq', uuid),
  },
  iphone: {
    gjendja: () => ipcRenderer.invoke('iphone:gjendja'),
    kodi: () => ipcRenderer.invoke('iphone:kodi'),
    mbyllKodin: () => ipcRenderer.invoke('iphone:mbyllKodin'),
    harroje: () => ipcRenderer.invoke('iphone:harroje'),
    /** (lloji, te) => …; kthen funksionin që e heq dëgjimin. */
    ndegjo: (fn) => {
      const h = (_e, lloji, te) => fn(lloji, te);
      ipcRenderer.on('iphone:ngjarje', h);
      return () => ipcRenderer.removeListener('iphone:ngjarje', h);
    },
  },
  ekrani: {
    ndezur: (po) => ipcRenderer.invoke('ekrani:ndezur', !!po),
  },
});
