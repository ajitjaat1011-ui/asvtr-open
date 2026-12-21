import {mkdirSync,copyFileSync,writeFileSync} from 'node:fs'
mkdirSync('vendor',{recursive:true})
for(const [pkg,dest] of Object.entries({
 'lucide/dist/umd/lucide.min.js':'lucide.min.js',
 'motion/dist/motion.js':'motion.min.js',
 'heic2any/dist/heic2any.min.js':'heic2any.min.js',
 '@breezystack/lamejs/dist/lamejs.js':'lame53.js',
}))copyFileSync('node_modules/'+pkg,'vendor/'+dest)
writeFileSync('vendor/local-fonts.css','/* System fonts in the community build. */')
