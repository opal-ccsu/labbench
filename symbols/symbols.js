/* Stats symbols you should know: Psy 215 and Psy 210.
   One list, read by two pages: labbench/symbols/ and the panel at the top of labbench/glossary/.
   Each row links to its glossary entry (entry = the glossary id); the full explanation lives there.
   it: true when APA sets the symbol in italics (Latin statistical symbols); Greek letters and Σ stay upright. */
var SYMBOLS = [
  { group:'Describing a sample', rows:[
    { s:'N',  say:'en',            mean:'How many people are in the whole sample.',                          pair:'',    it:true,  entry:'sample-size' },
    { s:'n',  say:'small en',      mean:'How many people are in one group.',                                 pair:'',    it:true,  entry:'sample-size' },
    { s:'M',  say:'em',            mean:'The sample mean.',                                                  pair:'μ',   it:true,  entry:'mean' },
    { s:'SD', say:'S-D',           mean:'The sample standard deviation: the typical distance from the mean.',pair:'σ',   it:true,  entry:'standard-deviation' },
    { s:'s²', say:'s squared',     mean:'The sample variance: the standard deviation squared.',                                  pair:'σ²',  it:true,  entry:'variance' },
    { s:'Σ',  say:'capital sigma', mean:'Add them all up.',                                                  pair:'',    it:false, entry:'sigma-capital' },
    { s:'X, Y', say:'ex, why',     mean:'A score. X is the predictor or IV; Y is the outcome.',              pair:'',    it:true,  entry:'predictor-criterion' },
    { s:'z',  say:'zee',           mean:'A score’s distance from the mean, in standard deviations.',                         pair:'',    it:true,  entry:'z-score' } ]},
  { group:'The population', rows:[
    { s:'μ',  say:'mew',           mean:'The population mean.',                                              pair:'M',   it:false, entry:'mu' },
    { s:'σ',  say:'sigma',         mean:'The population standard deviation.',                                pair:'SD',  it:false, entry:'sigma-lowercase' },
    { s:'σ²', say:'sigma squared', mean:'The population variance.',                                          pair:'s²',  it:false, entry:'sigma-lowercase' },
    { s:'ρ',  say:'row',           mean:'The population correlation.',                                       pair:'r',   it:false, entry:'rho' } ]},
  { group:'Testing', rows:[
    { s:'H₀', say:'H-naught',      mean:'The null hypothesis: nothing is going on.',                         pair:'',    it:true,  entry:'null-hypothesis' },
    { s:'H₁', say:'H-one',         mean:'The alternative hypothesis: something is.',                         pair:'',    it:true,  entry:'alternative-hypothesis' },
    { s:'α',  say:'alpha',         mean:'The significance level (.05); also Cronbach’s α, a scale’s reliability.', pair:'', it:false, entry:'alpha-three-meanings' },
    { s:'β',  say:'beta',          mean:'The Type II error rate; in SPSS’s Beta column, a standardized slope.', pair:'', it:false, entry:'beta-two-meanings' },
    { s:'t',  say:'tee',           mean:'The test statistic for the t tests.',                               pair:'',    it:true,  entry:'test-statistic' },
    { s:'F',  say:'eff',           mean:'The test statistic for ANOVA, and for a regression model.',         pair:'',    it:true,  entry:'f-ratio' },
    { s:'χ²', say:'kai squared',   mean:'The test statistic for the chi-square tests.',                      pair:'',    it:false, entry:'chi' },
    { s:'df', say:'D-F',           mean:'Degrees of freedom: they go in parentheses after t, F, χ² and r.',  pair:'',    it:true,  entry:'degrees-of-freedom' },
    { s:'p',  say:'pee',           mean:'How unusual a result this big would be if the null hypothesis were true.',           pair:'',    it:true,  entry:'p-value' } ]},
  { group:'Effect size and prediction', rows:[
    { s:'d',  say:'dee',           mean:'Cohen’s d: the size of a difference between two means, in standard deviations.',    pair:'',    it:true,  entry:'cohens-d' },
    { s:'r',  say:'are',           mean:'The sample correlation, −1 to +1.',                                 pair:'ρ',   it:true,  entry:'pearson-r' },
    { s:'r²', say:'are squared',   mean:'The share of variance two variables have in common.',               pair:'',    it:true,  entry:'r-squared' },
    { s:'R²', say:'capital R squared', mean:'The share of the outcome’s variance the whole regression model predicts.', pair:'', it:true, entry:'model-fit' },
    { s:'η²', say:'ay-ta squared', mean:'The share of the DV’s variance predictable from the IV.',             pair:'',    it:false, entry:'eta' },
    { s:'partial η²', say:'partial ay-ta squared', mean:'Eta squared with the design’s other effects set aside (SPSS reports this one).', pair:'', it:false, entry:'partial-eta-squared' },
    { s:'b',  say:'bee',           mean:'A slope: how much the predicted value changes for each one-unit change in the predictor.',        pair:'',    it:true,  entry:'slope' },
    { s:'Ŷ',  say:'why-hat',       mean:'The predicted value of Y.',                                         pair:'',    it:true,  entry:'regression-equation' },
    { s:'SE', say:'S-E',           mean:'Standard error: how much a statistic would vary from sample to sample.', pair:'', it:true, entry:'standard-error' } ]}
];

/* APA type style at display time, for text stored as plain text (the glossary, the Concept Bench).
   Takes text that is already HTML-escaped and contains no tags. Latin statistical symbols become
   italic; superscripts and subscripts stay outside the italics (R², H₀); Greek letters are left upright.
   Letters that are only statistics inside a formula (a, b, B, X, Y) are italicized only next to an
   operator, so "Group B" and "the B column" stay roman. Used by the glossary, this page, and the Concept Bench. */
function apaFmt(html){
  if(!html) return html;
  // leave Excel and SPSS function calls alone: COUNTIF(B:B,">=20"), NORM.DIST(x, mean, SD, TRUE), T.TEST(...)
  var parts=[], src=String(html), re=/(?:\b[A-Z][A-Z0-9]*(?:\.[A-Z0-9]+)+|\b[A-Z]{2,}[A-Z0-9]*)\(/g, last=0, m;
  while((m=re.exec(src))){ var j=m.index+m[0].length, depth=1; while(j<src.length&&depth){ if(src[j]==='(') depth++; else if(src[j]===')') depth--; j++ }
    parts.push([src.slice(last,m.index),true],[src.slice(m.index,j),false]); last=j; re.lastIndex=j }
  parts.push([src.slice(last),true]);
  return parts.map(function(p){ return p[1]?apaText(p[0]):p[0] }).join('');
}
function apaText(out){
  var NB='(?<![\\w’\'.\\/])', NA='(?![\\w’\'])';
  var i=function(s){ return '<i>'+s+'</i>' };
  // always-italic symbols when they stand alone: SD, SE, df, M, N, n, t, F, p, r, d, z, Ŷ, and R/s/H before their super- or subscript
  out=out.replace(new RegExp(NB+'(SD|SE|df|M|N|n|t|F|p|r|d|z|Ŷ)'+NA+'(?!\\.[A-Za-z])','g'), function(m,s){ return i(s) });
  out=out.replace(new RegExp(NB+'([Rrs])(?=[²₀₁₂])','g'), function(m,s){ return i(s) });
  out=out.replace(new RegExp(NB+'(H)(?=[₀₁])','g'), function(m,s){ return i(s) });
  // formula-only letters, italic only next to an operator: b, B, X, Y after = + − ÷ or before = + − ÷ ); a only beside = + −
  out=out.replace(new RegExp(NB+'b(?=X'+NA+')','g'), i('b'));
  out=out.replace(new RegExp('(?<=[=+−÷]\\s?)([bBXY])'+NA+'(?![:\\d])','g'), function(m,s){ return i(s) });
  out=out.replace(new RegExp('(?<=\\(\\s?)([XY])(?=\\s?[−+=])','g'), function(m,s){ return i(s) });
  out=out.replace(new RegExp(NB+'([bBXY])(?=\\s?[=+−÷)])','g'), function(m,s){ return i(s) });
  out=out.replace(new RegExp('(?<=[=+−]\\s?)a'+NA+'|'+NB+'a(?=\\s?[=+−])','g'), i('a'));
  out=out.replace(/<i>b<\/i>X(?![\w’'])/g, '<i>bX</i>');
  return out;
}

/* Render the table into an element. glossaryHref: path to the glossary page from the calling page ('' when on it). */
function renderSymbols(el, glossaryHref){
  function esc(s){ return String(s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c] }) }
  function sym(r){ return r.it ? '<i>'+esc(r.s)+'</i>' : esc(r.s) }
  var h='<table class="symtab"><thead><tr><th scope="col">Symbol</th><th scope="col">Say it</th><th scope="col">What it means in 215 and 210</th><th scope="col">Partner</th><th scope="col">APA</th></tr></thead>';
  SYMBOLS.forEach(function(g){
    h+='<tbody><tr class="symgroup"><th colspan="5" scope="rowgroup">'+esc(g.group)+'</th></tr>';
    g.rows.forEach(function(r){
      h+='<tr><td class="sym" data-l="Symbol"><a href="'+glossaryHref+'#'+esc(r.entry)+'">'+sym(r)+'</a></td><td class="say" data-l="Say it">'+esc(r.say)+'</td><td class="mean" data-l="Means">'+apaFmt(esc(r.mean))+'</td><td class="pair" data-l="Partner">'+(r.pair?(/[A-Za-z]/.test(r.pair)?'<i>'+esc(r.pair)+'</i>':esc(r.pair)):'')+'</td><td class="ital" data-l="APA">'+(r.it?'italic':'upright')+'</td></tr>';
    });
    h+='</tbody>';
  });
  el.innerHTML=h+'</table>';
}
