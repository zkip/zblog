#!/usr/bin/env node
import fs from 'fs';
import path from 'path';


function sync() {

  const articles = []

  function collect(filepath) {
    console.log(filepath,'LLL');
    const stat = fs.statSync(filepath);
    
    if (stat.isDirectory()) {
      for (const name of fs.readdirSync(filepath)) {
        collect(path.join(filepath, name));
      }
    } else {
      articles.push(
        {
          path: filepath,
          size: stat.size,
          create_time: stat.birthtime,
          last_modified_time: stat.mtime,
          last_access_time: stat.atime
        }
      );
    }
  }

  collect(".gn-pages-temp/articles");

  // const meta = JSON.parse(fs.readFileSync("meta.json"));

  fs.writeFileSync("meta.json", JSON.stringify(articles));
}

sync()