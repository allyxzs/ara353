.PHONY: test demo grafico clean

test:
	node tests/testes.js

demo:
	./bin/ara353 demo

grafico:
	node tools/gerar-svg.js

clean:
	rm -rf node_modules
