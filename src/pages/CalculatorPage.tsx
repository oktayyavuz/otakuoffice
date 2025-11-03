import { useState, useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { History, Calculator as CalcIcon, Ruler, X, Copy, Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

interface HistoryEntry {
  expression: string;
  result: string;
  timestamp: Date;
}

type CalculatorMode = 'basic' | 'scientific';
type UnitCategory = 'length' | 'weight' | 'temperature' | 'volume';

export default function CalculatorPage() {
  const [display, setDisplay] = useState("0");
  const [previousValue, setPreviousValue] = useState<number | null>(null);
  const [operation, setOperation] = useState<string | null>(null);
  const [_newNumber, setNewNumber] = useState(true);
  const [mode, setMode] = useState<CalculatorMode>('basic');
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [unitCategory, setUnitCategory] = useState<UnitCategory>('length');
  const [unitFrom, setUnitFrom] = useState<string>('meter');
  const [unitTo, setUnitTo] = useState<string>('kilometer');
  const [unitValue, setUnitValue] = useState<string>('0');
  const [memory, setMemory] = useState<number>(0);
  const [copied, setCopied] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  
  const unitConversions: Record<UnitCategory, Record<string, number>> = {
    length: {
      meter: 1,
      kilometer: 0.001,
      centimeter: 100,
      millimeter: 1000,
      inch: 39.3701,
      foot: 3.28084,
      yard: 1.09361,
      mile: 0.000621371,
    },
    weight: {
      gram: 1,
      kilogram: 0.001,
      pound: 0.00220462,
      ounce: 0.035274,
      ton: 0.000001,
    },
    temperature: {
      celsius: 1,
      fahrenheit: 1,
      kelvin: 1,
    },
    volume: {
      liter: 1,
      milliliter: 1000,
      gallon: 0.264172,
      quart: 1.05669,
      pint: 2.11338,
      cup: 4.22675,
      fluidOunce: 33.814,
    },
  };

  const getAvailableUnits = (category: UnitCategory): string[] => {
    return Object.keys(unitConversions[category]);
  };

  const convertUnit = (value: number, from: string, to: string, category: UnitCategory): number => {
    if (category === 'temperature') {
      const num = parseFloat(value.toString());
      if (from === 'celsius' && to === 'fahrenheit') return (num * 9/5) + 32;
      if (from === 'fahrenheit' && to === 'celsius') return (num - 32) * 5/9;
      if (from === 'celsius' && to === 'kelvin') return num + 273.15;
      if (from === 'kelvin' && to === 'celsius') return num - 273.15;
      if (from === 'fahrenheit' && to === 'kelvin') return (num - 32) * 5/9 + 273.15;
      if (from === 'kelvin' && to === 'fahrenheit') return (num - 273.15) * 9/5 + 32;
      return num;
    }
    const fromFactor = unitConversions[category][from] || 1;
    const toFactor = unitConversions[category][to] || 1;
    return (value * fromFactor) / toFactor;
  };

  const addToHistory = useCallback((expression: string, result: string) => {
    setHistory((prev) => [
      { expression, result, timestamp: new Date() },
      ...prev.slice(0, 49), 
    ]);
  }, []);

  const calculate = useCallback((a: number, b: number, op: string): number => {
    switch (op) {
      case "+":
        return a + b;
      case "-":
        return a - b;
      case "×":
        return a * b;
      case "÷":
        return b !== 0 ? a / b : 0;
      case "^":
        return Math.pow(a, b);
      case "√":
        return Math.sqrt(b);
      default:
        return b;
    }
  }, []);

  const handleScientificFunction = useCallback((func: string) => {
    const current = parseFloat(display);
    let result: number;
    let expression = '';

    switch (func) {
      case 'sin':
        result = Math.sin(current * Math.PI / 180);
        expression = `sin(${current}°)`;
        break;
      case 'cos':
        result = Math.cos(current * Math.PI / 180);
        expression = `cos(${current}°)`;
        break;
      case 'tan':
        result = Math.tan(current * Math.PI / 180);
        expression = `tan(${current}°)`;
        break;
      case 'ln':
        result = current > 0 ? Math.log(current) : 0;
        expression = `ln(${current})`;
        break;
      case 'log':
        result = current > 0 ? Math.log10(current) : 0;
        expression = `log(${current})`;
        break;
      case 'sqrt':
        result = Math.sqrt(current);
        expression = `√(${current})`;
        break;
      case 'square':
        result = current * current;
        expression = `(${current})²`;
        break;
      case 'pi':
        result = Math.PI;
        expression = 'π';
        break;
      case 'e':
        result = Math.E;
        expression = 'e';
        break;
      default:
        return;
    }

    setDisplay(String(result));
    setNewNumber(true);
    if (expression) {
      addToHistory(expression, String(result));
    }
  }, [display, addToHistory]);

  const handleNumber = useCallback((num: string) => {
    setNewNumber((wasNew) => {
      if (wasNew) {
        setDisplay(num);
        return false;
      } else {
        setDisplay((prev) => prev === "0" ? num : prev + num);
        return false;
      }
    });
  }, []);

  const handleOperation = useCallback((op: string) => {
    setDisplay((prev) => {
      const currentValue = parseFloat(prev);
      
      setPreviousValue((prevVal) => {
        if (prevVal === null) {
          setOperation(op);
          setNewNumber(true);
          return currentValue;
        } else {
          setOperation((currentOp) => {
            if (currentOp) {
              const result = calculate(prevVal, currentValue, currentOp);
              setDisplay(String(result));
              setPreviousValue(result);
              setNewNumber(true);
              return op;
            }
            setNewNumber(true);
            return op;
          });
          return prevVal;
        }
      });

      return prev;
    });
  }, [calculate]);

  const handleEquals = useCallback(() => {
    setPreviousValue((prevVal) => {
      setOperation((currentOp) => {
        setDisplay((prev) => {
          if (prevVal !== null && currentOp) {
            const currentValue = parseFloat(prev);
            const result = calculate(prevVal, currentValue, currentOp);
            const expression = `${prevVal} ${currentOp} ${currentValue}`;
            addToHistory(expression, String(result));
            setNewNumber(true);
            return String(result);
          }
          return prev;
        });
        return null;
      });
      return null;
    });
  }, [calculate, addToHistory]);

  const handleClear = useCallback(() => {
    setDisplay("0");
    setPreviousValue(null);
    setOperation(null);
    setNewNumber(true);
  }, []);

  const handleDecimal = useCallback(() => {
    setNewNumber((wasNew) => {
      if (wasNew) {
        setDisplay("0.");
        return false;
      } else {
        setDisplay((prev) => (!prev.includes(".") ? prev + "." : prev));
        return false;
      }
    });
  }, []);

  const handleBackspace = useCallback(() => {
    setDisplay((prev) => {
      if (prev.length > 1) {
        return prev.slice(0, -1);
      } else {
        return "0";
      }
    });
  }, []);

  const handleHistoryClick = useCallback((entry: HistoryEntry) => {
    setDisplay(entry.result);
    setNewNumber(true);
  }, []);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(display);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Copy failed:', error);
    }
  }, [display]);

  const handleMemoryAdd = useCallback(() => {
    const current = parseFloat(display);
    setMemory(prev => prev + current);
  }, [display]);

  const handleMemorySubtract = useCallback(() => {
    const current = parseFloat(display);
    setMemory(prev => prev - current);
  }, [display]);

  const handleMemoryRecall = useCallback(() => {
    setDisplay(String(memory));
    setNewNumber(true);
  }, [memory]);

  const handleMemoryClear = useCallback(() => {
    setMemory(0);
  }, []);

  const formatNumber = (num: string): string => {
    if (num.includes('.')) {
      const [integer, decimal] = num.split('.');
      return `${parseFloat(integer).toLocaleString('tr-TR')}.${decimal}`;
    }
    return parseFloat(num).toLocaleString('tr-TR');
  };

  const handleUnitConversion = useCallback(() => {
    const value = parseFloat(unitValue);
    if (isNaN(value)) return;
    const result = convertUnit(value, unitFrom, unitTo, unitCategory);
    setUnitValue(result.toFixed(6).replace(/\.?0+$/, ''));
    setUnitFrom(unitTo);
  }, [unitValue, unitFrom, unitTo, unitCategory]);

  
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        handleNumber(e.key);
        return;
      }
      
      if (e.code.startsWith('Numpad')) {
        const num = e.code.replace('Numpad', '');
        if (num >= '0' && num <= '9') {
          e.preventDefault();
          handleNumber(num);
          return;
        }
        
        if (e.code === 'NumpadAdd') {
          e.preventDefault();
          handleOperation('+');
          return;
        }
        if (e.code === 'NumpadSubtract') {
          e.preventDefault();
          handleOperation('-');
          return;
        }
        if (e.code === 'NumpadMultiply') {
          e.preventDefault();
          handleOperation('×');
          return;
        }
        if (e.code === 'NumpadDivide') {
          e.preventDefault();
          handleOperation('÷');
          return;
        }
        if (e.code === 'NumpadEnter') {
          e.preventDefault();
          handleEquals();
          return;
        }
        if (e.code === 'NumpadDecimal') {
          e.preventDefault();
          handleDecimal();
          return;
        }
      }
      
      if (e.key === '+') {
        e.preventDefault();
        handleOperation('+');
        return;
      }
      if (e.key === '-') {
        e.preventDefault();
        handleOperation('-');
        return;
      }
      if (e.key === '*') {
        e.preventDefault();
        handleOperation('×');
        return;
      }
      if (e.key === '/') {
        e.preventDefault();
        handleOperation('÷');
        return;
      }
      
      if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        handleEquals();
        return;
      }
      
      if (e.key === '.') {
        e.preventDefault();
        handleDecimal();
        return;
      }
      
      if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        handleBackspace();
        return;
      }
      
      if (e.key === 'Escape' || (e.key.toLowerCase() === 'c' && !e.ctrlKey && !e.metaKey && !e.altKey)) {
        e.preventDefault();
        handleClear();
        return;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [handleNumber, handleOperation, handleEquals, handleDecimal, handleBackspace, handleClear]);

  const basicButtons = [
    { label: "C", onClick: handleClear, variant: "destructive" as const },
    { label: "÷", onClick: () => handleOperation("÷"), variant: "secondary" as const },
    { label: "×", onClick: () => handleOperation("×"), variant: "secondary" as const },
    { label: "⌫", onClick: handleBackspace, variant: "secondary" as const },
    { label: "7", onClick: () => handleNumber("7") },
    { label: "8", onClick: () => handleNumber("8") },
    { label: "9", onClick: () => handleNumber("9") },
    { label: "-", onClick: () => handleOperation("-"), variant: "secondary" as const },
    { label: "4", onClick: () => handleNumber("4") },
    { label: "5", onClick: () => handleNumber("5") },
    { label: "6", onClick: () => handleNumber("6") },
    { label: "+", onClick: () => handleOperation("+"), variant: "secondary" as const },
    { label: "1", onClick: () => handleNumber("1") },
    { label: "2", onClick: () => handleNumber("2") },
    { label: "3", onClick: () => handleNumber("3") },
    { label: "=", onClick: handleEquals, variant: "default" as const, className: "row-span-2" },
    { label: "0", onClick: () => handleNumber("0"), className: "col-span-2" },
    { label: ".", onClick: handleDecimal },
  ];

  const scientificButtons = [
    { label: "sin", onClick: () => handleScientificFunction('sin'), variant: "outline" as const },
    { label: "cos", onClick: () => handleScientificFunction('cos'), variant: "outline" as const },
    { label: "tan", onClick: () => handleScientificFunction('tan'), variant: "outline" as const },
    { label: "ln", onClick: () => handleScientificFunction('ln'), variant: "outline" as const },
    { label: "log", onClick: () => handleScientificFunction('log'), variant: "outline" as const },
    { label: "√", onClick: () => handleScientificFunction('sqrt'), variant: "outline" as const },
    { label: "x²", onClick: () => handleScientificFunction('square'), variant: "outline" as const },
    { label: "x^y", onClick: () => handleOperation("^"), variant: "outline" as const },
    { label: "π", onClick: () => handleScientificFunction('pi'), variant: "outline" as const },
    { label: "e", onClick: () => handleScientificFunction('e'), variant: "outline" as const },
  ];

  const unitLabels: Record<string, string> = {
    meter: 'Metre',
    kilometer: 'Kilometre',
    centimeter: 'Santimetre',
    millimeter: 'Milimetre',
    inch: 'İnç',
    foot: 'Fit',
    yard: 'Yarda',
    mile: 'Mil',
    gram: 'Gram',
    kilogram: 'Kilogram',
    pound: 'Pound',
    ounce: 'Ons',
    ton: 'Ton',
    celsius: 'Santigrat',
    fahrenheit: 'Fahrenheit',
    kelvin: 'Kelvin',
    liter: 'Litre',
    milliliter: 'Mililitre',
    gallon: 'Galon',
    quart: 'Quart',
    pint: 'Pint',
    cup: 'Fincan',
    fluidOunce: 'Sıvı Ons',
  };

  return (
    <div ref={containerRef} className="space-y-6 max-w-4xl mx-auto px-4" tabIndex={0}>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center"
      >
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
          Hesap Makinesi
        </h1>
        <p className="text-muted-foreground mt-2">
          Hızlı hesaplamalar, bilimsel fonksiyonlar ve birim dönüştürücü
        </p>
      </motion.div>

      <Tabs defaultValue="calculator" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="calculator">
            <CalcIcon className="h-4 w-4 mr-2" />
            Hesap Makinesi
          </TabsTrigger>
          <TabsTrigger value="history">
            <History className="h-4 w-4 mr-2" />
            Geçmiş ({history.length})
          </TabsTrigger>
          <TabsTrigger value="converter">
            <Ruler className="h-4 w-4 mr-2" />
            Birim Dönüştürücü
          </TabsTrigger>
        </TabsList>

        <TabsContent value="calculator" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="overflow-hidden bg-card border-border">
              <CardContent className="p-0">
                <div className="bg-gradient-to-r from-primary/20 to-secondary/20 p-6 border-b border-border">
                  <div className="flex items-center justify-between mb-4">
                    <div className="text-right flex-1">
                      <div className="text-sm text-muted-foreground mb-2 h-6 flex items-center justify-end min-h-[1.5rem]">
                        {previousValue !== null && operation && (
                          `${formatNumber(String(previousValue))} ${operation}`
                        )}
                        {memory !== 0 && (
                          <Badge variant="secondary" className="ml-2">M: {formatNumber(String(memory))}</Badge>
                        )}
                      </div>
                      <div className="text-4xl font-bold text-foreground break-all min-h-[3rem] flex items-center justify-end gap-2">
                        <span className="truncate">{formatNumber(display)}</span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 flex-shrink-0"
                          onClick={handleCopy}
                          title="Kopyala"
                        >
                          {copied ? (
                            <Check className="h-4 w-4 text-green-500" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 ml-4">
                      <div className="flex gap-2">
                      <Button
                        variant={mode === 'basic' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setMode('basic')}
                      >
                        Basit
                      </Button>
                      <Button
                        variant={mode === 'scientific' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setMode('scientific')}
                      >
                        Bilimsel
                      </Button>
                      </div>
                      {mode === 'basic' && (
                        <div className="grid grid-cols-4 gap-1">
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 text-xs"
                            onClick={handleMemoryAdd}
                            title="Memory Add"
                          >
                            M+
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 text-xs"
                            onClick={handleMemorySubtract}
                            title="Memory Subtract"
                          >
                            M-
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 text-xs"
                            onClick={handleMemoryRecall}
                            title="Memory Recall"
                          >
                            MR
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 text-xs"
                            onClick={handleMemoryClear}
                            title="Memory Clear"
                          >
                            MC
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="p-4">
                  {mode === 'scientific' && (
                    <div className="grid grid-cols-5 gap-2 mb-2">
                      {scientificButtons.map((button, index) => (
                        <Button
                          key={index}
                          variant={button.variant || "outline"}
                          onClick={button.onClick}
                          className="h-12 text-sm"
                        >
                          {button.label}
                        </Button>
                      ))}
                    </div>
                  )}
                  <div className="grid grid-cols-4 gap-2">
                    {basicButtons.map((button, index) => (
                      <motion.div
                        key={index}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className={button.className || ""}
                      >
                        <Button
                          variant={button.variant || "outline"}
                          onClick={button.onClick}
                          className="h-16 w-full text-lg font-semibold"
                        >
                          {button.label}
                        </Button>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {history.length > 0 && !showHistory && (
              <Button
                variant="outline"
                onClick={() => setShowHistory(true)}
                className="w-full"
              >
                <History className="h-4 w-4 mr-2" />
                Geçmişi Göster ({history.length})
              </Button>
            )}
            {showHistory && history.length > 0 && (
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold">Son İşlemler</h3>
                    <Button variant="ghost" size="sm" onClick={() => setShowHistory(false)}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                  <ScrollArea className="h-[400px]">
                    <div className="space-y-2">
                      {history.slice(0, 10).map((entry, index) => (
                        <div
                          key={index}
                          className="p-2 rounded hover:bg-accent cursor-pointer"
                          onClick={() => handleHistoryClick(entry)}
                        >
                          <div className="text-sm text-muted-foreground">{entry.expression}</div>
                          <div className="font-semibold">{entry.result}</div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="history" className="mt-6">
          <Card>
            <CardContent className="p-6">
              {history.length === 0 ? (
                <div className="text-center py-12">
                  <History className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground">Henüz geçmiş kaydı yok</p>
                </div>
              ) : (
                <ScrollArea className="h-[500px]">
                  <div className="space-y-2">
                    {history.map((entry, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="p-4 rounded-lg border hover:bg-accent cursor-pointer"
                        onClick={() => handleHistoryClick(entry)}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="text-sm text-muted-foreground mb-1">{entry.expression}</div>
                            <div className="text-2xl font-bold">{entry.result}</div>
                          </div>
                          <Badge variant="secondary" className="ml-4">
                            {new Date(entry.timestamp).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}
                          </Badge>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="converter" className="mt-6">
          <Card>
            <CardContent className="p-6">
              <div className="space-y-6">
                <div>
                  <label className="text-sm font-medium mb-2 block">Kategori</label>
                  <div className="grid grid-cols-4 gap-2">
                    {(['length', 'weight', 'temperature', 'volume'] as UnitCategory[]).map((cat) => (
                      <Button
                        key={cat}
                        variant={unitCategory === cat ? 'default' : 'outline'}
                        onClick={() => {
                          setUnitCategory(cat);
                          const units = getAvailableUnits(cat);
                          setUnitFrom(units[0]);
                          setUnitTo(units[1] || units[0]);
                        }}
                      >
                        {cat === 'length' && 'Uzunluk'}
                        {cat === 'weight' && 'Ağırlık'}
                        {cat === 'temperature' && 'Sıcaklık'}
                        {cat === 'volume' && 'Hacim'}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Değer</label>
                    <input
                      type="number"
                      value={unitValue}
                      onChange={(e) => setUnitValue(e.target.value)}
                      className="w-full h-12 px-4 rounded-md border border-input bg-background text-lg"
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Birimden</label>
                    <select
                      value={unitFrom}
                      onChange={(e) => setUnitFrom(e.target.value)}
                      className="w-full h-12 px-4 rounded-md border border-input bg-background"
                    >
                      {getAvailableUnits(unitCategory).map((unit) => (
                        <option key={unit} value={unit}>
                          {unitLabels[unit] || unit}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Birime</label>
                    <select
                      value={unitTo}
                      onChange={(e) => setUnitTo(e.target.value)}
                      className="w-full h-12 px-4 rounded-md border border-input bg-background"
                    >
                      {getAvailableUnits(unitCategory).map((unit) => (
                        <option key={unit} value={unit}>
                          {unitLabels[unit] || unit}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <Button onClick={handleUnitConversion} className="w-full" size="lg">
                  Dönüştür
                </Button>

                {unitValue !== '0' && (
                  <div className="p-4 rounded-lg bg-muted text-center">
                    <div className="text-2xl font-bold">
                      {unitValue} {unitLabels[unitFrom] || unitFrom} = {convertUnit(parseFloat(unitValue) || 0, unitFrom, unitTo, unitCategory).toFixed(6).replace(/\.?0+$/, '')} {unitLabels[unitTo] || unitTo}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}