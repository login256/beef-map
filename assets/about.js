'use strict';

const auditRows = document.getElementById('auditRows');
for (const part of parts) {
  const row = auditRows.insertRow();
  row.id = 'ref-' + part.id;
  const heading = document.createElement('th');
  heading.scope = 'row';
  const article = document.createElement('a');
  article.href = './index.html#part-' + part.id;
  article.textContent = partName(part.id);
  heading.append(article);
  const mapping = cutNames[part.id];
  if (mapping) {
    const english = document.createElement('span');
    english.className = 'auditEnglish';
    english.lang = 'en';
    english.textContent = mapping.english;
    heading.append(english);
  }
  const scope = document.createElement('span');
  scope.className = 'auditType';
  scope.textContent = part.scope;
  heading.append(scope);
  row.append(heading);

  const info = row.insertCell();
  if (mapping) {
    const note = document.createElement('p');
    note.textContent = mapping.note;
    info.append(note);
    if (hotpotByPart[part.id].length) {
      const hotpot = document.createElement('p');
      hotpot.textContent = hotpotByPart[part.id].map(d=>d.name+'（'+d.cuts[part.id]+'）').join('、');
      info.append(hotpot);
    }
  }
  const position = document.createElement('p');
  position.textContent = part.desc;
  info.append(position);
  const references = row.insertCell();
  references.className = 'auditRefs';
  for (const id of partSources(part.id)) {
    const [title, url] = sources[id];
    const link = document.createElement('a');
    link.textContent = title;
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    references.append(link);
  }
}

document.getElementById('sourceDownload').hidden = !/^https?:$/.test(location.protocol);
