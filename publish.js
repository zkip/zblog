#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import chalk from 'chalk';
import ora from 'ora';
import boxen from 'boxen';
import yaml from "yaml";

// 显示欢迎信息
console.log(boxen(
	chalk.hex('#6cc644').bold('GitHub Pages Deployment Tool') +
	'\n' + chalk.grey('Automate deployment to your USER.github.io repository'),
	{
		padding: 1,
		margin: 1,
		borderStyle: 'round',
		borderColor: '#6cc644',
		backgroundColor: '#1e1e1e'
	}
));

function sync() {
	const articles = []
	function collect(filepath) {
		const stat = fs.statSync(filepath);
		if (stat.isDirectory()) {
			for (const name of fs.readdirSync(filepath)) {
				collect(path.join(filepath, name));
			}
		} else {
			articles.push({
				path: filepath,
				size: stat.size,
				create_time: stat.birthtime,
				last_modified_time: stat.mtime,
				last_access_time: stat.atime
			});
		}
	}

	collect(".gh-pages-temp/articles");
	fs.writeFileSync(".gh-pages-temp/meta.json", JSON.stringify(articles));
}

const secrets = yaml.parse(fs.readFileSync(".secrets").toString());
const { username } = secrets;

// 主函数
async function main() {
	try {
		let repoUrl = `git@github.com:${username}/${username}.github.io.git`;

		const buildDir = path.join(process.cwd(), 'build');

		// 开始部署
		const deployDir = path.join(process.cwd(), '.gh-pages-temp');
		const spinner = ora('Preparing deployment...').start();

		try {
			// 1. 创建临时目录
			spinner.text = 'Creating temporary directory...';
			if (fs.existsSync(deployDir)) {
				fs.rmSync(deployDir, { recursive: true, force: true });
			}
			fs.mkdirSync(deployDir);

			// 2. 初始化Git仓库
			spinner.text = 'Initializing Git repository...';
			execSync('git init', { cwd: deployDir, stdio: 'ignore' });
			execSync(`git remote add origin ${repoUrl}`, { cwd: deployDir, stdio: 'ignore' });

			// 3. 尝试拉取现有内容（如果有）
			spinner.text = 'Checking for existing site content...';
			try {
				execSync('git pull origin master', { cwd: deployDir, stdio: 'ignore' });
			} catch (e) {
				// 第一次部署时忽略这个错误
			}

			// 4. 复制构建文件
			spinner.text = 'Copying build files...';
			copyFolderSync(buildDir, deployDir);

			sync();
			fs.writeFileSync(path.join(deployDir, '.nojekyll'), '');

			// 6. 提交更改
			spinner.text = 'Committing changes...';
			execSync('git add -A', { cwd: deployDir, stdio: 'ignore' });
			const commitMessage = `Publish: ${new Date().toISOString()}`;
			execSync(`git commit -m "${commitMessage}" --allow-empty`, {
				cwd: deployDir,
				stdio: 'ignore'
			});

			// 7. 推送到GitHub
			spinner.text = 'Pushing to GitHub Pages...';
			execSync('git push -u origin master --force', {
				cwd: deployDir,
				stdio: 'ignore'
			});

			// 8. 清理
			spinner.text = 'Cleaning up...';
			fs.rmSync(deployDir, { recursive: true, force: true });

			spinner.succeed(chalk.green(`Successfully deployed to https://${username}.github.io`));

			// 显示部署信息
			console.log('\n' + boxen(
				chalk.bold('Deployment Successful!') +
				`\n\nYour site is now live at: ${chalk.cyan(`https://${username}.github.io`)}` +
				'\n\n' + chalk.grey('Changes may take 1-2 minutes to appear'),
				{
					padding: 1,
					margin: 1,
					borderStyle: 'round',
					borderColor: 'green'
				}
			));
		} catch (error) {
			spinner.fail('Deployment failed');
			console.error(chalk.red(`Error: ${error.message}`));
			console.error(chalk.grey('Check your credentials and network connection'));
			process.exit(1);
		}
	} catch (error) {
		console.error(chalk.red(`Unexpected error: ${error.message}`));
		process.exit(1);
	}
}

// 辅助函数：递归复制文件夹
function copyFolderSync(source, target) {
	if (!fs.existsSync(target)) fs.mkdirSync(target);

	const files = fs.readdirSync(source);
	for (const file of files) {
		const srcPath = path.join(source, file);
		const destPath = path.join(target, file);

		if (fs.lstatSync(srcPath).isDirectory()) {
			copyFolderSync(srcPath, destPath);
		} else {
			fs.copyFileSync(srcPath, destPath);
		}
	}
}

main();