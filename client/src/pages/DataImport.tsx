import { useState, useRef } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Upload, FileText, CheckCircle, XCircle, Loader2, Trash2, Download, Music, Youtube, BarChart3 } from "lucide-react";

interface ParsedPreview {
  headers: string[];
  rowCount: number;
  sourceType: "distrokid" | "spotify_artists" | "youtube" | "unknown";
  preview: Record<string, string>[];
  delimiter: string;
}

export default function DataImport() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileContent, setFileContent] = useState<string>("");
  const [parsedData, setParsedData] = useState<ParsedPreview | null>(null);
  const [sourceType, setSourceType] = useState<"distrokid" | "spotify_artists" | "youtube">("distrokid");
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const utils = trpc.useUtils();
  const { data: imports, isLoading: importsLoading } = trpc.dataImports.list.useQuery();
  
  const parseFileMutation = trpc.dataImports.parseFile.useMutation({
    onSuccess: (data) => {
      setParsedData(data as ParsedPreview);
      if (data.sourceType !== "unknown") {
        setSourceType(data.sourceType);
      }
      toast.success(`Parsed ${data.rowCount} rows from file`);
    },
    onError: (error) => {
      toast.error(`Failed to parse file: ${error.message}`);
    },
  });

  const importMutation = trpc.dataImports.importEarnings.useMutation({
    onSuccess: (data) => {
      toast.success(`Successfully imported ${data.recordCount} records`);
      setParsedData(null);
      setSelectedFile(null);
      setFileContent("");
      utils.dataImports.list.invalidate();
      utils.importedEarnings.list.invalidate();
      utils.importedAnalytics.list.invalidate();
    },
    onError: (error) => {
      toast.error(`Import failed: ${error.message}`);
    },
  });

  const deleteMutation = trpc.dataImports.deleteImport.useMutation({
    onSuccess: () => {
      toast.success("Import deleted");
      utils.dataImports.list.invalidate();
    },
  });

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedFile(file);
    const content = await file.text();
    setFileContent(content);
    
    parseFileMutation.mutate({
      content,
      fileName: file.name,
    });
  };

  const handleImport = () => {
    if (!fileContent || !selectedFile) return;
    
    setIsUploading(true);
    importMutation.mutate({
      content: fileContent,
      fileName: selectedFile.name,
      sourceType,
    }, {
      onSettled: () => setIsUploading(false),
    });
  };

  const getSourceIcon = (source: string) => {
    switch (source) {
      case "distrokid": return <Music className="h-4 w-4" />;
      case "youtube": return <Youtube className="h-4 w-4" />;
      case "spotify_artists": return <BarChart3 className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed": return <Badge className="bg-green-500/20 text-green-400">Completed</Badge>;
      case "processing": return <Badge className="bg-yellow-500/20 text-yellow-400">Processing</Badge>;
      case "failed": return <Badge className="bg-red-500/20 text-red-400">Failed</Badge>;
      default: return <Badge className="bg-gray-500/20 text-gray-400">Pending</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Data Import</h1>
        <p className="text-muted-foreground mt-1">
          Import earnings from DistroKid, Spotify for Artists, and YouTube Studio
        </p>
      </div>

      <Tabs defaultValue="upload" className="space-y-4">
        <TabsList className="bg-card border border-border">
          <TabsTrigger value="upload">Upload File</TabsTrigger>
          <TabsTrigger value="history">Import History</TabsTrigger>
        </TabsList>

        <TabsContent value="upload" className="space-y-4">
          {/* File Upload Card */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5 text-primary" />
                Upload Data File
              </CardTitle>
              <CardDescription>
                Upload TSV or CSV files exported from DistroKid, Spotify for Artists, or YouTube Studio
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Select File</Label>
                  <div className="flex gap-2">
                    <Input
                      ref={fileInputRef}
                      type="file"
                      accept=".tsv,.csv,.txt"
                      onChange={handleFileSelect}
                      className="bg-background"
                    />
                  </div>
                  {selectedFile && (
                    <p className="text-sm text-muted-foreground">
                      Selected: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Data Source</Label>
                  <Select value={sourceType} onValueChange={(v) => setSourceType(v as typeof sourceType)}>
                    <SelectTrigger className="bg-background">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="distrokid">
                        <div className="flex items-center gap-2">
                          <Music className="h-4 w-4" />
                          DistroKid Earnings
                        </div>
                      </SelectItem>
                      <SelectItem value="spotify_artists">
                        <div className="flex items-center gap-2">
                          <BarChart3 className="h-4 w-4" />
                          Spotify for Artists
                        </div>
                      </SelectItem>
                      <SelectItem value="youtube">
                        <div className="flex items-center gap-2">
                          <Youtube className="h-4 w-4" />
                          YouTube Studio
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {parseFileMutation.isPending && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Parsing file...
                </div>
              )}
            </CardContent>
          </Card>

          {/* Preview Card */}
          {parsedData && (
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-primary" />
                    Data Preview
                  </span>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{parsedData.rowCount} rows</Badge>
                    <Badge variant="outline">{parsedData.headers.length} columns</Badge>
                    <Badge className="bg-primary/20 text-primary">{parsedData.sourceType}</Badge>
                  </div>
                </CardTitle>
                <CardDescription>
                  Review the first 10 rows before importing
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="overflow-x-auto rounded-lg border border-border">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/50">
                        {parsedData.headers.slice(0, 8).map((header, i) => (
                          <TableHead key={i} className="text-xs font-medium">
                            {header}
                          </TableHead>
                        ))}
                        {parsedData.headers.length > 8 && (
                          <TableHead className="text-xs">+{parsedData.headers.length - 8} more</TableHead>
                        )}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {parsedData.preview.map((row, i) => (
                        <TableRow key={i}>
                          {parsedData.headers.slice(0, 8).map((header, j) => (
                            <TableCell key={j} className="text-xs max-w-[150px] truncate">
                              {row[header] || "-"}
                            </TableCell>
                          ))}
                          {parsedData.headers.length > 8 && (
                            <TableCell className="text-xs text-muted-foreground">...</TableCell>
                          )}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                <div className="flex justify-end gap-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setParsedData(null);
                      setSelectedFile(null);
                      setFileContent("");
                      if (fileInputRef.current) fileInputRef.current.value = "";
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleImport}
                    disabled={isUploading || importMutation.isPending}
                    className="bg-primary hover:bg-primary/90"
                  >
                    {isUploading || importMutation.isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Importing...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Import {parsedData.rowCount} Records
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Instructions */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle>How to Export Your Data</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <h4 className="font-medium flex items-center gap-2">
                    <Music className="h-4 w-4 text-green-400" />
                    DistroKid
                  </h4>
                  <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
                    <li>Go to Bank in DistroKid</li>
                    <li>Click "See Excruciating Detail"</li>
                    <li>Select date range</li>
                    <li>Click Download (TSV format)</li>
                  </ol>
                </div>
                <div className="space-y-2">
                  <h4 className="font-medium flex items-center gap-2">
                    <BarChart3 className="h-4 w-4 text-green-400" />
                    Spotify for Artists
                  </h4>
                  <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
                    <li>Open Spotify for Artists</li>
                    <li>Go to Music tab</li>
                    <li>Click the download icon</li>
                    <li>Select Songs or Audience data</li>
                  </ol>
                </div>
                <div className="space-y-2">
                  <h4 className="font-medium flex items-center gap-2">
                    <Youtube className="h-4 w-4 text-red-400" />
                    YouTube Studio
                  </h4>
                  <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
                    <li>Open YouTube Studio</li>
                    <li>Go to Analytics</li>
                    <li>Click Advanced Mode</li>
                    <li>Export as CSV</li>
                  </ol>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle>Import History</CardTitle>
              <CardDescription>
                View and manage your previous data imports
              </CardDescription>
            </CardHeader>
            <CardContent>
              {importsLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : imports && imports.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>File</TableHead>
                      <TableHead>Source</TableHead>
                      <TableHead>Records</TableHead>
                      <TableHead>Total Earnings</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {imports.map((imp) => (
                      <TableRow key={imp.id}>
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            {getSourceIcon(imp.sourceType)}
                            <span className="max-w-[200px] truncate">{imp.fileName}</span>
                          </div>
                        </TableCell>
                        <TableCell className="capitalize">{imp.sourceType.replace("_", " ")}</TableCell>
                        <TableCell>{imp.recordCount?.toLocaleString()}</TableCell>
                        <TableCell>
                          {imp.totalEarningsCents 
                            ? `$${(imp.totalEarningsCents / 100).toFixed(2)}`
                            : "-"
                          }
                        </TableCell>
                        <TableCell>{getStatusBadge(imp.status || "pending")}</TableCell>
                        <TableCell className="text-muted-foreground">
                          {imp.createdAt ? new Date(imp.createdAt).toLocaleDateString() : "-"}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              if (confirm("Delete this import and all associated data?")) {
                                deleteMutation.mutate({ id: imp.id });
                              }
                            }}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No imports yet. Upload a file to get started.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
