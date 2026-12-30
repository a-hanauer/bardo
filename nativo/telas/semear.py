# Só para as telas de teste: um grupo de mentira e nenhuma conversa com o banco real
import sys
p = sys.argv[1]; s = open(p).read(); a = "\nGrupos.load();\n"; assert s.count(a) == 1
seed = """
Space.call = async () => { throw new Error('sem rede'); }; Space.run = async () => {};
Grupos.load();
if (!Grupos.ids.length) { const g = Grupos.enter('AAAABBBBCCCC', true); g.games.info = { id: 'info', title: 'Quinta do Commander', u: 1 }; ['Ana', 'Bia', 'Caio'].forEach((n, i) => g.byName(n, PALETTE[i])); g.store(); }
"""
open(p, 'w').write(s.replace(a, seed))
