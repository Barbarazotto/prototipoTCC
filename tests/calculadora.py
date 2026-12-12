import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'backend'))
from schemas import EstimativaViagemCreate
from calculadora_viagem import calcular_estimativa_viagem
from precos_destinos import listar_precos_destinos
for slug in ['gramado','porto-de-galinhas','salvador','rio-de-janeiro','foz-do-iguacu','maragogi','lencois-maranhenses','bonito','campos-do-jordao']:
    for adultos in (1,4):
        r=calcular_estimativa_viagem(EstimativaViagemCreate(destino_slug=slug,quantidade_dias=4,quantidade_noites=3,quantidade_adultos=adultos))
        assert r is not None
        print(slug,adultos,'OK')
