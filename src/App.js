import React, { useState } from 'react';
import { Upload, Download, FileText, CheckCircle, AlertCircle } from 'lucide-react';
import * as XLSX from 'xlsx';

export default function ExcelToARXMLConverter() {
  const [data, setData] = useState([]);
  const [status, setStatus] = useState('');
  const [arxml, setArxml] = useState('');
  const [headers, setHeaders] = useState([]);

  const handleFileUpload = async (event) => {
    const uploadedFile = event.target.files[0];
    if (!uploadedFile) return;

    setStatus('Processing...');

    try {
      const arrayBuffer = await uploadedFile.arrayBuffer();
      const workbook = XLSX.read(arrayBuffer, { type: 'array' });
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(firstSheet, { defval: '' });

      if (jsonData.length > 0) {
        setHeaders(Object.keys(jsonData[0]));
        setData(jsonData);
        setStatus('success');
      } else {
        setStatus('error');
      }
    } catch (error) {
      console.error('Error reading file:', error);
      setStatus('error');
    }
  };

  const generateARXML = () => {
    if (data.length === 0) return;

    let arxmlContent = `<?xml version="1.0" encoding="UTF-8"?>
<AUTOSAR xmlns="http://autosar.org/schema/r4.0" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://autosar.org/schema/r4.0 AUTOSAR_4-3-0.xsd">
  <AR-PACKAGES>
    <AR-PACKAGE>
      <SHORT-NAME>EthernetVLANConfiguration</SHORT-NAME>
      <ELEMENTS>
`;

    data.forEach((row, index) => {
      arxmlContent += `        <ETHERNET-COMMUNICATION-CONTROLLER>
          <SHORT-NAME>VLAN_${row.VLANID || row['VLAN ID'] || index}</SHORT-NAME>
          <ETHERNET-COMMUNICATION-CONTROLLER-VARIANTS>
            <ETHERNET-COMMUNICATION-CONTROLLER-CONDITIONAL>
              <MAC-ADDRESS>${row.MACAddress || row['MAC Address'] || 'FF:FF:FF:FF:FF:FF'}</MAC-ADDRESS>
              <VLAN-IDENTIFIER>${row.VLANID || row['VLAN ID'] || '0'}</VLAN-IDENTIFIER>
`;

      if (row.IPAddress || row['IP Address']) {
        arxmlContent += `              <IP-ADDRESS>${row.IPAddress || row['IP Address']}</IP-ADDRESS>
`;
      }

      if (row.Gateway || row['Gateway']) {
        arxmlContent += `              <DEFAULT-GATEWAY>${row.Gateway || row['Gateway']}</DEFAULT-GATEWAY>
`;
      }

      if (row.SubnetMask || row['Subnet Mask']) {
        arxmlContent += `              <SUBNET-MASK>${row.SubnetMask || row['Subnet Mask']}</SUBNET-MASK>
`;
      }

      if (row.Priority || row['Priority']) {
        arxmlContent += `              <VLAN-PRIORITY>${row.Priority || row['Priority']}</VLAN-PRIORITY>
`;
      }

      arxmlContent += `            </ETHERNET-COMMUNICATION-CONTROLLER-CONDITIONAL>
          </ETHERNET-COMMUNICATION-CONTROLLER-VARIANTS>
        </ETHERNET-COMMUNICATION-CONTROLLER>
`;
    });

    arxmlContent += `      </ELEMENTS>
    </AR-PACKAGE>
  </AR-PACKAGES>
</AUTOSAR>`;

    setArxml(arxmlContent);
  };

  const downloadARXML = () => {
    if (!arxml) return;

    const blob = new Blob([arxml], { type: 'application/xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ethernet_vlan_config.arxml';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-lg shadow-xl p-8">
          <div className="flex items-center gap-3 mb-6">
            <FileText className="w-8 h-8 text-indigo-600" />
            <h1 className="text-3xl font-bold text-gray-800">Excel to ARXML Converter</h1>
          </div>
          <p className="text-gray-600 mb-8">Convert Ethernet VLAN routing information to AUTOSAR ARXML format</p>

          {/* File Upload */}
          <div className="mb-8">
            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-indigo-300 rounded-lg cursor-pointer bg-indigo-50 hover:bg-indigo-100 transition">
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <Upload className="w-10 h-10 mb-2 text-indigo-500" />
                <p className="mb-2 text-sm text-gray-700">
                  <span className="font-semibold">Click to upload</span> or drag and drop
                </p>
                <p className="text-xs text-gray-500">Excel files (.xlsx, .xls)</p>
              </div>
              <input
                type="file"
                className="hidden"
                accept=".xlsx,.xls"
                onChange={handleFileUpload}
              />
            </label>
          </div>

          {/* Status Message */}
          {status === 'success' && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <span className="text-green-800">File uploaded successfully! {data.length} rows detected.</span>
            </div>
          )}

          {status === 'error' && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-600" />
              <span className="text-red-800">Error reading file. Please check the format.</span>
            </div>
          )}

          {/* Preview Data */}
          {data.length > 0 && (
            <div className="mb-8">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Data Preview</h2>
              <div className="overflow-x-auto border border-gray-200 rounded-lg">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      {headers.map((header, idx) => (
                        <th key={idx} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {data.slice(0, 5).map((row, idx) => (
                      <tr key={idx}>
                        {headers.map((header, hdIdx) => (
                          <td key={hdIdx} className="px-4 py-3 text-sm text-gray-700">
                            {row[header]}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {data.length > 5 && (
                <p className="text-sm text-gray-500 mt-2">Showing 5 of {data.length} rows</p>
              )}
            </div>
          )}

          {/* Convert Button */}
          {data.length > 0 && (
            <div className="mb-6">
              <button
                onClick={generateARXML}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-6 rounded-lg transition flex items-center justify-center gap-2"
              >
                <FileText className="w-5 h-5" />
                Generate ARXML
              </button>
            </div>
          )}

          {/* ARXML Preview */}
          {arxml && (
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">ARXML Output</h2>
              <div className="bg-gray-900 text-green-400 p-4 rounded-lg overflow-x-auto max-h-96 overflow-y-auto">
                <pre className="text-xs">{arxml}</pre>
              </div>
            </div>
          )}

          {/* Download Button */}
          {arxml && (
            <button
              onClick={downloadARXML}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition flex items-center justify-center gap-2"
            >
              <Download className="w-5 h-5" />
              Download ARXML File
            </button>
          )}
        </div>

        {/* Expected Format Info */}
        <div className="mt-6 bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-3">Expected Excel Format</h3>
          <p className="text-gray-600 mb-3">Your Excel sheet should contain columns such as:</p>
          <ul className="list-disc list-inside text-gray-600 space-y-1">
            <li><strong>VLAN ID</strong> - VLAN identifier</li>
            <li><strong>MAC Address</strong> - Hardware MAC address</li>
            <li><strong>IP Address</strong> - IPv4 address</li>
            <li><strong>Subnet Mask</strong> - Network subnet mask</li>
            <li><strong>Gateway</strong> - Default gateway</li>
            <li><strong>Priority</strong> - VLAN priority (optional)</li>
          </ul>
          <p className="text-sm text-gray-500 mt-3">Note: Column names are flexible and will be auto-detected</p>
        </div>
      </div>
    </div>
  );
}